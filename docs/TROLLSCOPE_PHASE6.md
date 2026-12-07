# TrollScope 6.0 — Historical Intelligence & Evidence Vault

## Implemented
- Adds an explicit “Save current scan to vault” action. No raw chat text is added to the vault automatically.
- Saves a timestamped scan snapshot with stream title, account-level aggregate indicators, moderator review labels, same-scan relationship summary, and up to 250 most recent message records.
- Adds local search across stream titles, display names, message text, flags, and review notes.
- Provides per-snapshot View (JSON download) and Delete actions, plus full-vault JSON export and channel-specific vault deletion.
- Limits retention to 20 snapshots per channel and 250 message records per snapshot.
- Uses browser localStorage only; no new server, database, paid service, external AI, or cloud sync.

## Privacy and interpretation
- Raw public-chat message records are retained only after the operator explicitly saves a scan.
- Data remains in the current browser on this device. Clearing browser storage may remove it.
- Exports can contain public usernames and message text; protect exported files and share only when appropriate.
- Display-name recurrence is not verified identity. Similarity, repeated text, shared links, and behavior scores are review leads, not proof of coordination, intent, or misconduct.
- No automated moderation, punitive action, cross-channel identity matching, or deanonymization is added.

## Verification
- JavaScript syntax validation passed locally during implementation.
- Still required: deploy from main, test on Android, perform authorized livestream scans, confirm local save/search/export/delete behavior, and test storage limits in the target browser.
- Production deployment and real livestream end-to-end operation are not yet confirmed.
