# TrollScope Phase 2 — implementation and operating policy

## Release intent
TrollScope is a separate StreamStorm module for evidence-led review of publicly visible YouTube live-chat activity accessed through an account authorized by the operator.

## Free-first operating rule
- The implemented Phase 2 analysis runs in the browser using JavaScript and browser storage.
- No paid AI provider, paid enrichment service, subscription analytics service, or cloud database is called by these tools.
- YouTube Data API access remains subject to Google's published quota, authorization, and availability limits. "Free" means no additional paid StreamStorm service is intentionally invoked; it does not guarantee unlimited API usage.
- Features that would require additional paid infrastructure or an unimplemented API integration are visibly disabled rather than silently activated.

## Implemented in this phase
- Configurable rapid-posting thresholds and timing windows.
- Cross-username copycat/repeated-message clustering within a configurable time window.
- Link-domain frequency summary.
- Minute-level disruption timeline.
- Levenshtein-style username similarity review; this is a string comparison only and does not imply shared ownership.
- Export of individual and batch username dossiers in JSON.
- Export of a scan evidence log in JSON.
- Moderator review labels: confirmed disruptive conduct, context changes interpretation, false positive, benign, and unreviewed.
- Export and deletion controls for the channel's local history.\n- In-page alerts and optional browser notifications for newly flagged behavior or configurable score thresholds.\n- Individual dossier exports include a bounded recent evidence excerpt for moderator review.
- Explicit disabled states for moderator-only activity integration, cloud-synced dossiers, and external AI language analysis.

## Data and privacy boundaries
- Current historical summaries remain in browser local storage on the operator's device and are not synchronized between devices.
- Raw message text is retained in memory for the active scan and can be included in an operator-requested evidence export.
- Review labels currently apply to the active scan; durable, cross-device review history is not implemented.
- Do not collect private messages, attempt to deanonymize viewers, infer sensitive traits, or assume similar usernames represent the same person.
- Provide a human review step before moderation action. Scores are heuristic indicators, not validated probabilities, personality assessments, or proof of intent.

## Not implemented / deliberately locked
- Moderator action and channel-activity history: requires a supported API source and authorization model; current backend does not expose these records.
- Cloud-synced longitudinal account history: requires a deliberate storage/security/retention design and may create ongoing costs.
- External AI or third-party language intelligence: disabled to keep the baseline free and prevent chat content being sent to another provider.
- Automated bans, timeouts, or other punitive actions: not part of TrollScope's analysis workflow.

## Verification checklist before production use
1. Confirm Cloudflare Pages deploys the feature branch after merge.
2. Test with an operator-owned or explicitly authorized YouTube channel and a test livestream.
3. Confirm live polling, pause/resume, manual stop, and stream/API error finalization.
4. Test exports on desktop and Android, including PDF through browser print.
5. Test false-positive review and history deletion.
6. Validate API quota behavior and confirm no paid service bindings are required.
7. Measure precision/recall on moderator-labeled sample chats before making accuracy claims.
