# Intelligent Unlimited Access Engine (UAE)
Shared API efficiency and task-routing layer for StreamStorm and TrollScope.

**Status:** Phase 2 telemetry and the first Phase 3 local task are implemented on the development branch. UAE is monitor-only for existing provider calls; its separate local task gateway is active for the supported `dedupe_ids` task. External provider routing and AI failover are not enabled.

## Goal
Maximize practical free/low-cost capacity by selecting local processing first and using authorized providers only when needed and permitted. "Unlimited" is an operational efficiency goal, not a promise of unlimited third-party service.

## Non-negotiable rules
- Never evade quotas, rate limits, billing controls, identity checks, or terms through account/key/IP rotation.
- Paid providers stay disabled until explicitly approved and configured.
- Secrets remain server-side Cloudflare secrets; never expose them to browser code, localStorage, logs, or API responses.
- Preserve existing StreamStorm/TrollScope behavior, Google OAuth, timers, Live Chat, Top Messages, emergency stop, and the existing D1 database.
- Do not impose artificial app cooldowns on moderator chat processing. Configurable batches/intervals must still obey upstream provider and platform rules.
- Respect provider Retry-After/reset metadata; bounded exponential backoff with jitter and circuit breakers only. No tight retry loops.
- Local processing continues when optional AI providers are unavailable. Model/provider changes must be visible to the operator.

## Architecture
```
StreamStorm ─┐
             ├─ UAE task gateway ─ policy + task classifier
TrollScope ──┘       ├─ local processing (dedupe, rules, cache, aggregation)
                     ├─ provider adapters (authorized APIs, optional AI)
                     ├─ quota + health ledger
                     ├─ priority router + compliant failover
                     └─ audit/usage telemetry + operator dashboard
```

## Current implementation

### Phase 1 — Foundation
- Shared architecture, UAE dashboard entry and navigation.
- No production promotion.

### Phase 2 — Existing API telemetry
- Existing YouTube Data API calls record endpoint, HTTP status, latency and timestamp.
- Telemetry is written to an additive table and index in the existing D1 database; no new database is created.
- Records are scoped to the current StreamStorm session and retained for 30 days.
- No chat text, message bodies, OAuth tokens, provider credentials or request payloads are stored.
- `GET /api/uae/status` reports observed request counts, successes, errors, average latency, endpoint breakdown and recent events.
- Quota units and reset times are not inferred from request counts. They remain unknown unless an authoritative provider source supplies them.

### Phase 3 — First local task gateway
- Authenticated `POST /api/uae/process` currently supports `task_type: "dedupe_ids"`.
- The local task validates a maximum of 2,000 identifiers, removes duplicates and reports input/unique/duplicate counts.
- The response identifies `provider: "local"` and `external_request: false`.
- The dashboard self-tests use synthetic IDs and chat messages and make no YouTube request or quota-consuming call.\n- StreamStorm and TrollScope submit only when the operator taps the UAE analysis button; batches are capped at 2,000 records.
- `analyze_chat_batch` accepts up to 2,000 message records and returns deterministic review signals for duplicate IDs, repeated text, links and unusually high capitalization. It does not assign intent or a punitive risk score.
- Message text is processed in memory for the response and is not written to UAE telemetry or the D1 event ledger.
- These local tasks are a working foundation, not yet a general-purpose AI router or a full StreamStorm/TrollScope integration.

## Remaining rollout
- **Phase 3 expansion:** Add deterministic local processing, cache and queue metrics; connect suitable app tasks behind feature flags without changing existing flows.
- **Phase 4:** Add one authorized provider adapter at a time. Secrets stay in Cloudflare; adapters are disabled until configured and tested.
- **Phase 5:** Add provider quota ledger, authoritative reset tracking, eligibility-based routing, circuit breakers, bounded retries and compliant failover.
- **Phase 6:** Android preview tests: long chat sessions, pause/resume, provider exhaustion, no-provider state, and regression checks.
- **Phase 7:** Release only after preview approval; never auto-promote.

## Acceptance criteria
- Existing apps continue working with UAE disabled or in monitor-only mode.
- Telemetry contains no secrets, message text, OAuth tokens, request bodies or credentials.
- Local tasks run without external API calls and report which processor handled them.
- Quota exhaustion never freezes chat or creates retry storms.
- Failover follows provider terms and never silently changes data handling or model.
- Usage metrics are timestamped and distinguish measured values from estimates.
- No new database; future D1 changes are additive and reviewed.
- Regression tests cover existing chat, timers, controls, account selection and emergency stop.
