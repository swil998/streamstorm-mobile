import json
import os
import secrets
import sqlite3
import time
from pathlib import Path
from typing import Optional

from cryptography.fernet import Fernet, InvalidToken
from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.responses import RedirectResponse
from fastapi.staticfiles import StaticFiles
from google_auth_oauthlib.flow import Flow
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError
from itsdangerous import BadSignature, URLSafeTimedSerializer
from pydantic import BaseModel, Field

ROOT = Path(__file__).resolve().parent.parent
DB_PATH = Path(os.getenv("DATABASE_PATH", str(ROOT / "streamstorm.db")))
SCOPES = ["https://www.googleapis.com/auth/youtube.force-ssl"]
CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID", "")
CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET", "")
REDIRECT_URI = os.getenv("GOOGLE_REDIRECT_URI", "")
COOKIE_SECRET = os.getenv("SESSION_SECRET", "")
FERNET_KEY = os.getenv("TOKEN_ENCRYPTION_KEY", "")
COOKIE_NAME = "streamstorm_session"
COOKIE_SECURE = os.getenv("COOKIE_SECURE", "true").lower() == "true"

app = FastAPI(title="StreamStorm API", version="2.0.0")
serializer = URLSafeTimedSerializer(COOKIE_SECRET) if COOKIE_SECRET else None
cipher = Fernet(FERNET_KEY.encode()) if FERNET_KEY else None


def db():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("""CREATE TABLE IF NOT EXISTS sessions (
        sid TEXT PRIMARY KEY, state TEXT, token BLOB, created INTEGER NOT NULL
    )""")
    conn.commit()
    return conn


def config_ready():
    return all([CLIENT_ID, CLIENT_SECRET, REDIRECT_URI, serializer, cipher])


def get_sid(request: Request) -> Optional[str]:
    if not serializer:
        return None
    raw = request.cookies.get(COOKIE_NAME)
    if not raw:
        return None
    try:
        return serializer.loads(raw, max_age=60 * 60 * 24 * 14)
    except (BadSignature, Exception):
        return None


def set_session_cookie(response: Response, sid: str):
    response.set_cookie(
        COOKIE_NAME, serializer.dumps(sid), httponly=True,
        secure=COOKIE_SECURE, samesite="lax", max_age=60 * 60 * 24 * 14,
        path="/"
    )


def get_credentials(request: Request):
    sid = get_sid(request)
    if not sid or not cipher:
        raise HTTPException(401, "Connect your Google account first.")
    with db() as conn:
        row = conn.execute("SELECT token FROM sessions WHERE sid=?", (sid,)).fetchone()
    if not row or not row["token"]:
        raise HTTPException(401, "Google account is not connected.")
    try:
        from google.oauth2.credentials import Credentials
        raw = cipher.decrypt(row["token"]).decode()
        return Credentials.from_authorized_user_info(json.loads(raw), SCOPES)
    except (InvalidToken, ValueError, TypeError):
        raise HTTPException(401, "Stored authorization expired or is invalid. Reconnect Google.")


def youtube(request: Request):
    creds = get_credentials(request)
    if creds.expired and creds.refresh_token:
        from google.auth.transport.requests import Request as GoogleRequest
        try:
            creds.refresh(GoogleRequest())
            sid = get_sid(request)
            with db() as conn:
                conn.execute("UPDATE sessions SET token=? WHERE sid=?",
                             (cipher.encrypt(creds.to_json().encode()), sid))
                conn.commit()
        except Exception:
            raise HTTPException(401, "Google authorization expired. Reconnect your account.")
    return build("youtube", "v3", credentials=creds, cache_discovery=False)


@app.get("/health")
def health():
    return {"ok": True, "service": "StreamStorm API", "version": "2.0.0"}


@app.get("/api/status")
def status(request: Request):
    sid = get_sid(request)
    if not sid:
        return {"connected": False}
    with db() as conn:
        row = conn.execute("SELECT token FROM sessions WHERE sid=?", (sid,)).fetchone()
    return {"connected": bool(row and row["token"])}


@app.get("/auth/start")
def auth_start(response: Response):
    if not config_ready():
        raise HTTPException(503, "Server setup is incomplete. Add the Google OAuth and security environment variables.")
    sid = secrets.token_urlsafe(32)
    state = secrets.token_urlsafe(32)
    with db() as conn:
        conn.execute("INSERT INTO sessions(sid,state,created) VALUES(?,?,?)",
                     (sid, state, int(time.time())))
        conn.commit()
    flow = Flow.from_client_config({
        "web": {
            "client_id": CLIENT_ID, "client_secret": CLIENT_SECRET,
            "auth_uri": "https://accounts.google.com/o/oauth2/auth",
            "token_uri": "https://oauth2.googleapis.com/token",
            "redirect_uris": [REDIRECT_URI]
        }
    }, scopes=SCOPES, state=state, redirect_uri=REDIRECT_URI)
    url, _ = flow.authorization_url(
        access_type="offline", include_granted_scopes="true", prompt="consent"
    )
    redirect = RedirectResponse(url)
    set_session_cookie(redirect, sid)
    return redirect


@app.get("/auth/callback")
def auth_callback(request: Request, code: str = "", state: str = "", error: str = ""):
    if error:
        raise HTTPException(400, "Google authorization was cancelled or denied.")
    sid = get_sid(request)
    if not sid or not code or not state:
        raise HTTPException(400, "Missing authorization session. Start the connection again.")
    with db() as conn:
        row = conn.execute("SELECT state FROM sessions WHERE sid=?", (sid,)).fetchone()
    if not row or not secrets.compare_digest(row["state"] or "", state):
        raise HTTPException(400, "Authorization state check failed. Start again.")
    flow = Flow.from_client_config({
        "web": {
            "client_id": CLIENT_ID, "client_secret": CLIENT_SECRET,
            "auth_uri": "https://accounts.google.com/o/oauth2/auth",
            "token_uri": "https://oauth2.googleapis.com/token",
            "redirect_uris": [REDIRECT_URI]
        }
    }, scopes=SCOPES, state=state, redirect_uri=REDIRECT_URI)
    try:
        flow.fetch_token(code=code)
        token = cipher.encrypt(flow.credentials.to_json().encode())
    except Exception:
        raise HTTPException(400, "Google could not complete authorization. Check the OAuth redirect URI.")
    with db() as conn:
        conn.execute("UPDATE sessions SET token=?, state=NULL WHERE sid=?", (token, sid))
        conn.commit()
    return RedirectResponse("/", status_code=303)


@app.post("/auth/logout")
def logout(request: Request, response: Response):
    sid = get_sid(request)
    if sid:
        with db() as conn:
            conn.execute("DELETE FROM sessions WHERE sid=?", (sid,))
            conn.commit()
    response.delete_cookie(COOKIE_NAME, path="/", secure=COOKIE_SECURE, httponly=True, samesite="lax")
    return {"ok": True}


class MessageBody(BaseModel):
    live_chat_id: str = Field(min_length=5, max_length=200)
    message: str = Field(min_length=1, max_length=200)


@app.get("/api/stream")
def stream(request: Request, video_id: str):
    if not video_id or len(video_id) > 80:
        raise HTTPException(400, "Invalid video ID.")
    try:
        yt = youtube(request)
        result = yt.videos().list(part="snippet,liveStreamingDetails", id=video_id).execute()
        items = result.get("items", [])
        if not items:
            raise HTTPException(404, "Livestream not found or unavailable.")
        item = items[0]
        chat_id = item.get("liveStreamingDetails", {}).get("activeLiveChatId")
        if not chat_id:
            raise HTTPException(409, "No active live chat was found. The stream may be offline or chat may be disabled.")
        return {"video_id": video_id, "title": item.get("snippet", {}).get("title", ""),
                "live_chat_id": chat_id}
    except HttpError as exc:
        raise HTTPException(exc.resp.status, "YouTube API error. Check API enablement, quota, permissions and stream status.")


@app.get("/api/chat")
def chat(request: Request, live_chat_id: str, page_token: str = ""):
    try:
        yt = youtube(request)
        args = {"liveChatId": live_chat_id, "part": "snippet,authorDetails", "maxResults": 200}
        if page_token:
            args["pageToken"] = page_token
        result = yt.liveChatMessages().list(**args).execute()
        return {
            "items": [{
                "id": m.get("id"),
                "published_at": m.get("snippet", {}).get("publishedAt"),
                "author": m.get("authorDetails", {}).get("displayName", "Viewer"),
                "text": m.get("snippet", {}).get("displayMessage", "")
            } for m in result.get("items", [])],
            "next_page_token": result.get("nextPageToken", ""),
            "polling_interval_ms": result.get("pollingIntervalMillis", 5000)
        }
    except HttpError as exc:
        raise HTTPException(exc.resp.status, "Chat could not be read. The stream may have ended or YouTube may have rejected the request.")


@app.post("/api/messages")
def send_message(body: MessageBody, request: Request):
    try:
        yt = youtube(request)
        result = yt.liveChatMessages().insert(
            part="snippet",
            body={"snippet": {"liveChatId": body.live_chat_id, "type": "textMessageEvent",
                              "textMessageDetails": {"messageText": body.message}}}
        ).execute()
        return {"ok": True, "message_id": result.get("id")}
    except HttpError as exc:
        raise HTTPException(exc.resp.status, "YouTube did not accept the message. Check chat permissions and rate limits.")


@app.get("/api/me")
def me(request: Request):
    if not get_sid(request):
        raise HTTPException(401, "Not connected.")
    try:
        yt = youtube(request)
        result = yt.channels().list(part="snippet", mine=True).execute()
        items = result.get("items", [])
        return {"channel": items[0]["snippet"]["title"] if items else "Connected Google account"}
    except HttpError:
        raise HTTPException(401, "Could not verify the connected YouTube channel. Reconnect Google.")


app.mount("/", StaticFiles(directory=ROOT / "web", html=True), name="web")
