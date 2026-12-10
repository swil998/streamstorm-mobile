# StreamStorm 3.0

A responsive YouTube livestream moderation dashboard for Android and desktop browsers.

## Architecture
- Cloudflare Workers Builds deploys the application from GitHub.
- A Cloudflare Worker serves the static dashboard assets and handles API/OAuth routes.
- Cloudflare D1 stores encrypted OAuth sessions.
- YouTube Data API v3 supplies livestream metadata and chat operations.

The Worker entry point is `worker.js`; static assets are served from the repository root and API/auth/health routes run through `functions/[[path]].js`. This is a Workers project, not a Pages project.

## Deploy and preview
See [CLOUDFLARE_SETUP.md](CLOUDFLARE_SETUP.md) for the existing `streamstorm-mobile` Worker configuration.

- Production deploy command: `npx wrangler deploy`.
- Preview command: `npx wrangler preview` when Worker Previews are enabled.
- Preview D1 must use a separate database from production. Never point preview writes at the production D1 database.
- GitHub branch builds and Cloudflare preview checks must pass before a change is promoted to production.

## Features
- Google OAuth 2.0 authorization-code flow.
- Encrypted server-side token storage and automatic access-token refresh.
- Live livestream chat monitoring.
- Direct single-message sending and operator-started sequential message queues with no per-message approval or app-imposed queue cap.
- Outgoing-message priority: incoming chat monitoring yields while a send queue is active.
- Explicit duplicate messages and their order are preserved; uncertain delivery is never silently retried.
- Responsive mobile dashboard, TrollScope, LiveOps and UAE modules.
- Version history and a direct entry point to Cloudflare deployment rollback.

## Security and use
Only use accounts you own or are authorized to operate. The operator initiates single sends or starts a queued batch. No per-message confirmation is required. YouTube API and chat enforcement remain authoritative. No spam, mass posting, fake viewers, account rotation, cookie scraping, or moderation evasion.

## Limits
The in-memory queue is limited only by available device/browser memory. Individual messages must remain within YouTube's 200-character message limit. Cloudflare Free-tier quotas and YouTube API quota/policy limits apply. No unlimited operation is promised. Do not upgrade or add billing without explicit approval.
