# TrollScope 5.0 — Cross-Stream History

## Release scope
Adds a local cross-stream history view using existing per-channel profile aggregates. It surfaces recurring display names observed in more than one livestream on the same connected YouTube channel and provides a timeline export.

## Capabilities
- Lists display names observed across multiple distinct stream titles.
- Shows distinct stream count, number of retained scan observations, first/last observation dates, and a concise scan timeline.
- Exports a JSON historical timeline for moderator review.
- Uses the existing channel-local history database and retention limits; no new server or database is required.
- Existing history deletion for the connected channel also deletes the underlying records used by this view.

## Privacy and interpretation
- Scope is the same connected channel and this browser's local storage only; no cross-channel matching or external enrichment.
- Display names are mutable and non-unique. Recurrence is not verified identity, account ownership, coordination, or misconduct.
- Historical entries contain aggregate counts, timestamps, stream titles, and heuristic indicator scores, not retained raw message text.
- Scores are observational heuristics, not probabilities or validated risk assessments.
- No automated moderation or punitive action is added.

## Verification checklist
1. Deploy from main and load two or more authorized test livestreams on the same channel.
2. Complete scans with a deliberately recurring display name in the test environment.
3. Confirm cross-stream table lists the name only after it appears in distinct streams.
4. Confirm export contains aggregate timeline data and no full message text.
5. Confirm deleting channel history removes the source records.
6. Test browser-local persistence and Android/desktop layouts.

## Not claimed
This is not global account tracking, cross-channel identity resolution, or a coordination detector. Results require human contextual review.
