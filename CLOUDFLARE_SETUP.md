# StreamStorm — Cloudflare Workers deployment

This repository is configured as the existing **Cloudflare Worker** named `streamstorm-mobile`, using Workers Builds, static assets, a Worker entry point, and D1. Do not create a Pages project for this repository and do not use `wrangler pages deploy`.

## A. Verify Workers Builds settings
1. Open Cloudflare → Workers & Pages → `streamstorm-mobile` → Settings → Builds.
2. Confirm the connected GitHub repository is `swil998/streamstorm-mobile`.
3. Production branch: `main`.
4. Build command: leave blank (there is no frontend build step).
5. Deploy command: `npx wrangler deploy`.
6. If Worker Previews are enabled, Preview command: `npx wrangler preview`.
7. Confirm the Worker name remains `streamstorm-mobile`, matching `wrangler.toml`.

Workers Builds stores the deploy and preview commands in Cloudflare Settings → Builds; they are not controlled by `wrangler.toml`. The deploy command must not be set to `npx wrangler pages deploy` or a Pages command.

## B. Production D1
1. Cloudflare → Storage & Databases → D1 → confirm the production database is `streamstorm-db`.
2. Confirm its ID matches the production `[[d1_databases]]` binding in `wrangler.toml`.
3. Confirm the schema from `schema.sql` has been applied.
4. Do not change or recreate the production database during this correction.

## C. Separate preview D1 — required before enabling Worker Previews
Preview builds must not write to the production database.
1. Create a separate D1 database named `streamstorm-db-preview`.
2. Apply `schema.sql` to that preview database.
3. Copy its ID into `[[previews.d1_databases]]` in `wrangler.toml`, replacing `REPLACE_WITH_PREVIEW_D1_DATABASE_ID`.
4. Until this is configured, keep Worker Preview builds disabled. Production deployment uses the separate top-level production D1 binding and is not affected by the preview binding.

## D. Runtime secrets
In Cloudflare → Worker → Settings → Variables and Secrets, configure:
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET` (secret)
- `SESSION_SECRET` (secret; long random value)
- `TOKEN_ENCRYPTION_KEY` (secret; base64 encoding of 32 random bytes)

Never send secrets in chat or commit them to GitHub. Keep the existing production secrets unchanged during this deployment correction.

## E. Google OAuth
1. Enable YouTube Data API v3 in Google Cloud Console.
2. Create an OAuth Client ID → Web application.
3. Add the production Worker domain as an authorized JavaScript origin.
4. Add the exact redirect URI `https://YOUR_WORKER_DOMAIN/auth/callback`.
5. If the OAuth consent screen is in Testing, add the authorized Google account as a test user.
6. Keep client secrets only in Cloudflare Worker secrets.

## F. Verify before promotion
1. Confirm GitHub validation passes.
2. If previews are enabled, test the preview with the separate preview D1 and preview secrets.
3. On Android, verify login, stream loading, incoming chat, TrollScope, outgoing message confirmation, cancellation, and emergency stop.
4. Only then merge to `main` and confirm the production deployment is healthy.

## Version rollback
Open the StreamStorm dashboard → **VERSIONS** → **OPEN DEPLOYMENTS & SWITCH VERSION**. In Cloudflare, open the Worker → Deployments, choose a previous successful version, and select Rollback. Cloudflare creates a new deployment routing 100% of traffic to the selected version. Rollbacks do not revert D1 data or other external resources; review schema compatibility first.

## Limits
Cloudflare Free-tier quotas and YouTube API quota/policy limits apply. No unlimited operation is promised. Do not upgrade or add billing. If prompted for a paid plan or payment method, stop.
