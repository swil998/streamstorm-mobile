# Intelligent Unlimited Access Engine (UAE)
Shared API control plane for StreamStorm and TrollScope.

**Status:** Phase 2 telemetry implementation staged. Existing YouTube API calls are instrumented for non-sensitive request counts, HTTP status and latency. UAE remains monitor-only: no API routing, provider credentials, quota bypass, production deployment, or changes to existing application behavior.

## Goal
Maximize practical free/low-cost capacity by routing each task to an authorized provider or local processor. "Unlimited" is an operational goal, not a promise of unlimited third-party service.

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
TrollScope ──┘       ├─ local processing (rules, dedupe, cache, aggregation)
                     ├─ provider adapters (YouTube, AI inference, optional services)
                     ├─ quota + health ledger
                     ├─ priority router + compliant failover
                     └─ audit/usage telemetry + operator dashboard
```

## Core components
1. **Task gateway:** Common interface carrying app, task type, priority, deadline, payload size, and whether external processing is mandatory.
2. **Provider registry/adapters:** Common capabilities, health, quota, cost estimate, and execute methods. Initial families: YouTube Data API, opt-in AI inference providers, local processing, optional enrichment/storage only when needed.
3. **Quota/health ledger:** Provider/model/endpoint, quota unit, measured usage, configured cap, reset time, remaining estimate, latency, last error, health. Mark estimates as estimates; never invent reset times.
4. **Router:** Filter by task compatibility, authorization, policy, health, remaining quota/cost, and latency. Fail over only to a provider supporting equivalent task/data requirements. If none is eligible, queue or clearly report unavailable.
5. **High-volume chat pipeline:** Preserve existing polling behavior until tested; deduplicate message IDs; process inexpensive rules locally; batch optional AI analysis; keep chat display responsive; expose backlog, duplicates, failures, and last successful poll. Never use batching to bypass provider limits.
6. **Operator dashboard:** Per-provider status, free/paid/local designation, usage and reset confidence, requests/tokens/units, latency/errors/failovers, estimated cost, queue depth, and reasons for unavailability. Optional AI pause is separate from chat monitoring and emergency stop.

## Rollout
- **Phase 1 (this PR):** Architecture and read-only status page only.
- **Phase 2:** Inventory existing external calls; add non-secret telemetry. Verify the existing D1 binding before any persistence work; reuse it, do not create another database.
- **Phase 3:** Local-first deduplication, cache, deterministic rules, queue metrics, and configurable batch boundaries behind feature flags.
- **Phase 4:** One provider adapter at a time, secrets in Cloudflare, mocked tests, disabled by default.
- **Phase 5:** Quota ledger, compliant routing, reset tracking, circuit breakers, bounded retries, failover tests.
- **Phase 6:** Android preview tests including long chat sessions, pause/resume, provider exhaustion, and no-provider states.
- **Phase 7:** Release only after preview approval; never auto-promote.

## Acceptance criteria
- Existing apps work with UAE disabled.
- No secrets appear in browser storage, responses, source, or logs.
- Quota exhaustion never freezes chat or creates retry storms.
- Failover follows provider terms and never silently changes data handling/model.
- Local processing continues without AI APIs.
- Usage metrics are timestamped and distinguish measured values from estimates.
- No new database; future schema changes are additive and reviewed.
- Regression tests cover existing chat, timers, controls, account selection, and emergency stop.
