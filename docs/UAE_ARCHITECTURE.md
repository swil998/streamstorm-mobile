# Intelligent Unlimited Access Engine (UAE)
## Shared API control plane for StreamStorm and TrollScope

**Implementation status:** Architecture and isolated mobile status page staged for review. No provider credentials, account changes, database migrations, production deployments, or production configuration changes are included in this revision.

## Goal
Give both applications the greatest practical free/low-cost capacity by routing each task to an authorized provider or local processor, while accurately enforcing each provider's published quotas, rate limits, terms, and platform rules. "Unlimited" is an operational goal, not a promise of unlimited third-party service.

## Required safety and operating rules
- Never evade quotas, rate limits, billing controls, identity checks, or provider terms by rotating accounts, keys, IP addresses, or identities.
- Never silently create accounts or consume paid services. Paid providers remain disabled until the owner explicitly configures and approves them.
- Never expose API keys, OAuth refresh tokens, or provider secrets to browser JavaScript, logs, analytics, or the status page.
- Preserve the existing StreamStorm and TrollScope behavior, Google OAuth, timers, Live Chat, Top Messages, emergency stop, and existing D1 database. No production change is part of this revision.
- Do not impose artificial application cooldowns on moderator chat processing. Batch size and scheduling are configurable; upstream YouTube/provider requirements remain authoritative.
- A provider quota error must be visible and classified. Retry only when the provider's response permits it; use Retry-After/reset metadata where available, bounded exponential backoff with jitter, and a circuit breaker.
- Local processing must be deterministic and explainable where practical. Do not silently replace an unavailable AI model with a materially different model without showing the selected provider/model.

## Architecture

```
StreamStorm ─┐
             ├── UAE task gateway ── policy + task classifier
TrollScope ──┘          │
                        ├── local processing (rules, dedupe, cache, lightweight classifiers)
                        ├── provider adapters (YouTube, AI inference, storage, enrichment)
                        ├── quota ledger + health/circuit-breaker state
                        ├── priority router + compliant failover
                        └── audit/usage telemetry ── operator dashboard
```

### 1. Task gateway
One internal interface for both applications. Each request carries an application name, task type, priority, payload size, deadline, and whether an external provider is mandatory. The gateway validates input and applies task-specific policy before routing.

### 2. Provider registry and adapters
Adapters implement a common contract: `capabilities()`, `health()`, `estimateCost()`, `quotaStatus()`, and `execute(task)`. Initial adapter families:
- YouTube Data API: authorized account and video/chat operations. This remains subject to Google's quota units, scopes, OAuth, and live-chat polling interval.
- AI inference: opt-in adapters for free-tier providers and paid providers only after explicit approval.
- Local engine: duplicate detection, normalization, keyword/rule checks, cached classifications, aggregation, and queue preparation.
- Optional enrichment/storage adapters only when a concrete feature needs them.

Provider credentials are server-side Cloudflare secrets, never client-side settings or source code. Provider availability and current free-tier eligibility must be verified before enabling an adapter.

### 3. Quota and health ledger
Track provider, model/endpoint, quota unit, observed usage, configured cap, reset time, remaining estimate, last error, latency, and health. Treat estimates as estimates when a provider does not expose authoritative remaining quota. Do not infer a quota reset if the provider does not publish one.

### 4. Routing and failover
Routing order: task compatibility → authorization → policy compliance → provider health → remaining quota/cost → latency. Fail over only to an adapter that supports the same task and data handling requirements. If none is eligible, queue or return a clear unavailable state; never loop indefinitely.

### 5. High-volume chat processing
- Keep the existing upstream polling cadence and API response behavior until measured and tested.
- Deduplicate by message ID and maintain a short-lived cursor/checkpoint.
- Run inexpensive local filters first; send only eligible summaries or selected items to AI.
- Batch AI work by configurable size and deadline. Do not delay the local moderation display while waiting for optional AI analysis.
- Respect the provider's own request-size, concurrency, and rate limits. Application batching must not claim to bypass them.
- Preserve raw chat evidence and clearly separate observed facts from AI-generated classifications.
- Maintain a visible processing queue, backlog, dropped/duplicate counts, and last successful poll.

### 6. Operator dashboard
The UAE dashboard should show:
- Overall status and per-provider connection/health state.
- Enabled/disabled state and whether a provider is free-tier, paid, or local.
- Quota remaining/reset confidence and last updated time.
- Requests, tokens/units, latency, errors, failovers, and estimated cost.
- Current queue depth and local-vs-external processing split.
- Clear reasons when a provider is unavailable.
- A global pause switch for optional AI/enrichment routing. Existing chat monitoring and emergency-stop behavior remain separate.

## Rollout sequence
1. **Foundation (this revision):** document the architecture and expose a read-only UAE entry point. No provider calls or schema changes.
2. **Inventory and telemetry:** map every existing external request in StreamStorm/TrollScope; add non-secret request/latency/error counters and provider capability metadata. Verify the current Cloudflare D1 binding before any persistence work; reuse the existing database only.
3. **Local-first pipeline:** add dedupe, caching, deterministic rules, queue metrics, and batch boundaries behind feature flags.
4. **Provider adapters:** implement one adapter at a time; keep credentials in Cloudflare secrets; add mocked tests and explicit disabled-by-default configuration.
5. **Router and quota ledger:** introduce compliant selection, reset tracking, circuit breakers, bounded retries, and failover tests.
6. **Mobile preview:** test on the user's Android phone, including long-running chat, background/resume, account selection, provider exhaustion, and no-provider-available states.
7. **Release:** only after preview approval; never auto-promote to production.

## Acceptance criteria
- StreamStorm and TrollScope continue to work when UAE is disabled.
- No secrets appear in browser storage, network responses, source files, or logs.
- A provider quota exhaustion never causes a tight retry loop or freezes the chat UI.
- Failover never violates provider terms or silently changes model/data handling.
- Local processing continues when optional AI providers are unavailable.
- Usage and status values are timestamped and distinguish measured values from estimates.
- No new D1 database is created; any future schema changes are additive, reviewed, and use the existing configured database.
- Existing user-facing chat behavior, timers, controls, and emergency stop are regression-tested.
