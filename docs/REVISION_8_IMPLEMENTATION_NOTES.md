# StreamStorm / TrollScope Revision 8 — implementation notes

## Included in this revision

### StreamStorm
- Adds Live Chat and Top Messages view controls.
- Live Chat preserves arrival order.
- Top Messages is a local priority view using available YouTube chat metadata: channel owner, moderator, member, and Super Chat markers.
- This is not YouTube's native Top Chat algorithm or a server-provided Top Chat feed.
- API responses now include the role and Super Chat fields required by the local view.

### TrollScope
- Adds an Activity File Management panel.
- Saves current scan records as versioned JSON.
- Imports supported JSON evidence/message exports and CSV files containing username, timestamp, and message/text fields.
- Imported records are retained in local browser storage and can be searched by username in subsequent reports.
- Adds Quick Username Report and Full Behavioral Report.
- Searches current scan records, imported files, and the selected channel's local evidence vault.
- Adds Lenient, Balanced, and Strict contextual language review modes.
- Preserves evidence while changing only review scoring.
- Adds collapsible information panels and an execution log with elapsed-time feedback.

## Data and privacy boundaries
- Imported files and evidence remain in the current browser's local storage; they are not uploaded to a central cloud database.
- The search covers only records saved or imported into this browser and the current channel's local evidence vault.
- YouTube does not expose a universal historical comment database by display name through this application.
- A matching display name is not verified identity.
- The contextual language model is deterministic, local heuristics, not a human-level semantic model or external AI.
- Download feedback verifies that the browser download was initiated, not that the user retained the file successfully.

## Not included / requires a separate architecture change
- Guaranteed continuous background monitoring while the Android browser is suspended or closed. A service worker cannot reliably run a continuous polling loop. This requires a durable server-side job/queue or a native Android foreground service, plus lifecycle, consent, and API quota controls.
- Moderator-only historical chat retrieval beyond data already collected or exposed through authorized YouTube endpoints.
- Centralized cross-device storage or account-wide shared activity database.

## Deployment
This revision is staged on feature/trollscope-v8-streamstorm-chat-views. Review and merge the pull request before production deployment. Existing main remains unchanged until merge.
