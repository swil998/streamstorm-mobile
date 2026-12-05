# StreamStorm — no-subscription deployment

Use Cloudflare Pages Free + Pages Functions (Workers Free) + D1 Free. The free tier has usage caps; it is not unlimited.

## A. Connect GitHub to Cloudflare Pages
1. Create/sign in to Cloudflare and remain on the Free plan.
2. Workers & Pages → Create → Pages → Connect to Git.
3. Select `swil998/streamstorm-mobile`.
4. Framework preset: None. Build command: leave blank. Build output directory: `/` (or `.`, project root).
5. Deploy. Pages should serve root `index.html` and discover `functions/`.

## B. Create free D1 database
1. Cloudflare → Storage & Databases → D1 → Create database, name it `streamstorm-db`.
2. Open its Console and run the SQL in `schema.sql`.
3. Copy its database ID. Replace `REPLACE_WITH_D1_DATABASE_ID` in `wrangler.toml` and commit.
4. Pages project → Settings → Functions → D1 database bindings. Add binding name `DB`, select `streamstorm-db`, save and redeploy.

## C. Add encrypted environment secrets
Pages project → Settings → Environment variables → Production. Add:
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET` (encrypted secret)
- `SESSION_SECRET` (encrypted secret; long random string)
- `TOKEN_ENCRYPTION_KEY` (encrypted secret; base64 encoding of 32 random bytes)

Generate encryption key locally: `python -c "import base64,secrets; print(base64.urlsafe_b64encode(secrets.token_bytes(32)).decode())"`. Never send secrets in chat or commit them to GitHub.

## D. Google OAuth
1. In Google Cloud Console, enable YouTube Data API v3.
2. Create OAuth Client ID → Web application.
3. Add your Cloudflare Pages domain (e.g. `https://YOURPROJECT.pages.dev`) as an authorized JavaScript origin.
4. Add exact redirect URI: `https://YOURPROJECT.pages.dev/auth/callback`.
5. Configure OAuth consent screen; if Testing, add your Google account as a test user.
6. Put client ID and client secret in Cloudflare Pages environment variables. Never put secrets in this repository.

## E. Test
Open the Pages URL, connect Google, authorize YouTube access, load an active livestream URL, and test chat monitoring. Outgoing messages always require explicit review and confirmation.

## Free-tier limits
Cloudflare currently documents a Free Workers quota of 100,000 requests/day and D1 Free quotas of 5 million rows read/day and 100,000 rows written/day. Exceeding quotas may pause service until reset. YouTube has separate API quota and policy limits. No unlimited operation is promised. Do not upgrade or add billing. If prompted for a payment method or paid plan, stop.
