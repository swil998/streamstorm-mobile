# StreamStorm 2.0

A responsive YouTube livestream dashboard for Android and desktop browsers. It monitors an authorized livestream's chat and supports individually reviewed, human-approved messages.

## What is included

- Responsive dashboard served by FastAPI.
- Google OAuth 2.0 authorization-code flow handled by the backend.
- Encrypted server-side storage for OAuth credentials.
- YouTube Data API v3 integration for livestream lookup, chat monitoring and approved message insertion.
- Secure, HttpOnly session cookie.
- Docker and Render deployment blueprint.

This is an initial development foundation, not a verified production deployment. It has not yet been connected to your Google Cloud project or tested against your channel.

## Run locally

Requirements: Python 3.12+.

1. Create a Google Cloud project and enable **YouTube Data API v3**.
2. Configure an OAuth 2.0 **Web application** client.
3. Add this exact redirect URI to the OAuth client: `http://localhost:8000/auth/callback`.
4. Set the environment variables below. For local HTTP testing, set `COOKIE_SECURE=false`.
5. Install dependencies and start the server:

```bash
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# Android/Linux/macOS: source .venv/bin/activate
pip install -r server/requirements.txt
uvicorn server.main:app --reload --port 8000
```

Open `http://localhost:8000`.

## Required environment variables

- `GOOGLE_CLIENT_ID`: OAuth Web Client ID.
- `GOOGLE_CLIENT_SECRET`: OAuth Web Client Secret. Never commit this.
- `GOOGLE_REDIRECT_URI`: exact callback URL, e.g. `https://YOUR-SERVICE.onrender.com/auth/callback`.
- `SESSION_SECRET`: long random secret used to sign session cookies.
- `TOKEN_ENCRYPTION_KEY`: Fernet key used to encrypt OAuth credentials at rest.
- `COOKIE_SECURE`: keep `true` for HTTPS deployments; use `false` only for local HTTP testing.
- `DATABASE_PATH`: persistent database path. Render blueprint uses `/var/data/streamstorm.db`.

Generate secrets locally with:

```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"
```

Store secrets only in your hosting provider's environment settings. Do not paste them into chat or commit them to GitHub.

## Deploy

GitHub Pages hosts static files only; it cannot run the Python API or securely store OAuth tokens. Deploy this repository as a Docker web service (the included `render.yaml` is a Render blueprint). Attach persistent disk storage. Set the Google OAuth variables in the hosting dashboard. Then add the service callback URL to the Google OAuth client's **Authorized redirect URIs**.

The Render blueprint uses a paid Starter service and persistent disk; hosting charges may apply. Review current provider pricing before deploying.

## Security and scope

- Use only Google/YouTube accounts you own or are authorized to operate.
- Every outgoing chat message requires explicit confirmation in the UI.
- No mass messaging, hidden posting, fake viewers, account rotation, cookie scraping, or moderation evasion.
- Restrict the Google Cloud project and monitor YouTube API quota.
- For a public multi-user release, add rate limiting, CSRF protection, database migrations, operational monitoring, and a formal privacy policy before launch.
