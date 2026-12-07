# TrollScope 3.0 — Account Intelligence & Behavioral Correlation

## Release scope
TrollScope 3.0 extends the free, browser-local analysis workflow with longitudinal aggregate profiles and within-scan near-copy correlation. It uses only publicly visible live chat obtained through the operator's existing authorized YouTube connection.

## Added in 3.0
- Channel-scoped local profile key uses the connected YouTube channel ID returned by the existing account-status endpoint, rather than the local account-session ID.
- Exact display-name profiles aggregate scan count, total observed messages, behavior-indicator totals, last-observed timestamp, and up to 30 recent scan summaries.
- Profile view reports whether indicators appear to increase, decrease, or remain broadly stable across the last few recorded scans. This is descriptive and not a predictive model.
- Individual JSON dossiers include the matching local aggregate profile and an explicit identity caveat.
- Whole-stream reports include longitudinal display-name observations and near-copy message correlation observations.
- Near-copy correlation compares token overlap between messages by different display names within the configured time window. Matches are review leads only; they do not prove coordination.
- Legacy browser-local Phase 2 history is migrated in memory into the Phase 3 profile shape when read.
- Local profile storage is capped at 500 display-name profiles per channel, retaining the most recently observed profiles.
- Operator controls export or delete the local profile database for the selected channel.

## Data minimization
The persistent profile database stores aggregate counts, scan timestamps/titles, heuristic scores, and moderator review labels only. It does not store raw chat message text. Raw text remains in active-scan memory and appears in an evidence export only when the operator explicitly requests it. Profiles remain local to the browser/device; there is no cloud synchronization.

## Identity and interpretation limitations
- The YouTube live-chat messages endpoint used by this application currently supplies display names but not a stable author channel ID in the mapped response.
- Profiles therefore match exact display-name strings within the connected channel only. A changed display name may split one viewer's history; two different viewers can use similar or identical display names.
- Username similarity and near-copy message correlation are not identity attribution and are not proof of coordinated action.
- Behavior scores are heuristic indicators, not validated probabilities, personality assessments, or proof of intent.
- Historical trends reflect observations captured by this browser only and can be incomplete if scans are missed, history is cleared, or the operator changes device/browser.

## Free-first and locked capabilities
- New features execute in the browser using local storage and existing API polling.
- No paid AI provider, third-party enrichment service, new cloud database, or subscription analytics service is invoked.
- YouTube API authorization, quota, and availability restrictions remain applicable.
- Moderator-only activity integration, external AI analysis, cloud-synced profiles, and automated punitive actions remain disabled.

## Verification required
1. Confirm deployment from the merged main branch.
2. Test with a test livestream on a channel the operator is authorized to monitor.
3. Confirm channel-scoped key follows the selected connected channel, not the account session.
4. Run multiple scans and confirm profile totals, trends, and scan history update exactly once per scan.
5. Verify legacy history migration and profile export/deletion.
6. Confirm local storage contains aggregate records but no raw chat text.
7. Test near-copy matches with different usernames and contextually similar but benign messages to estimate false positives.
8. Verify reports and individual dossiers show the identity caveat and historical summary.
9. Test on Android and desktop browsers.

## Not claimed
This is not a validated classifier. No accuracy guarantee or statistical probability is claimed. Moderator-reviewed labeled datasets and formal precision/recall testing are required before any such claim.
