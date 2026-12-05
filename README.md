# StreamStorm 2.0

A responsive YouTube livestream dashboard for Android and desktop browsers, built for free-tier hosting.

## Architecture
- Cloudflare Pages Free hosts the web dashboard.
- Cloudflare Pages Functions (Workers Free) provides the API and secure Google OAuth callback.
- Cloudflare D1 Free stores encrypted OAuth sessions.
- YouTube Data API v3 supplies livestream metadata and chat operations.

## Features
- Google OAuth 2.0 authorization-code flow.
- Encrypted server-side token storage and automatic access-token refresh.
- Live livestream chat monitoring.
- Individually reviewed, human-approved chat messages.
- Responsive phone and desktop interface.

## Deploy for no subscription cost
Follow [CLOUDFLARE_SETUP.md](CLOUDFLARE_SETUP.md). It covers connecting this GitHub repository to Cloudflare Pages, creating the free D1 database, setting the required encrypted environment variables, and configuring Google OAuth.

**Do not choose a paid Cloudflare plan or enable billing.** Free-tier quotas apply and service may pause when limits are reached. YouTube API quota limits also apply.

## Google setup
Enable YouTube Data API v3 in Google Cloud and create an OAuth Web application client. Configure the Pages domain as an authorized JavaScript origin and `https://YOURPROJECT.pages.dev/auth/callback` as an authorized redirect URI. Store the OAuth client ID and secret in Cloudflare Pages environment variables only. Never commit secrets or send them in chat.

## Security and use
Only use accounts you own or are authorized to operate. Every outgoing message requires explicit user confirmation. No spam, mass posting, fake viewers, account rotation, cookie scraping, or moderation evasion.

## Status
This is a development build. The source code has been committed but the Cloudflare project, D1 database, Google OAuth credentials, and live YouTube test have not yet been configured. It is not yet a verified live service.
