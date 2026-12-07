# TrollScope 4.0 — Network Intelligence & Review Calibration

## Added capabilities
- Same-scan relationship review pairs accounts only when observable signals exist: near-copy wording, exact repeated text, or shared link domains.
- Pair rows show signal categories and evidence counts for human inspection.
- Busy-minute clusters summarize minutes containing messages from three or more display names. This is a weak activity-context indicator only.
- Relationship-map JSON export contains display names, signal categories, counts, and limited examples.
- Review summary export reports moderator-label distribution and review coverage only; it does not claim accuracy, precision, recall, or classifier validity.
- All new analysis is browser-local and uses chat messages already retrieved for the active authorized scan.

## Limitations and safeguards
- Shared phrases, domains, and timing have ordinary explanations; each correlation is a review lead, not proof of coordination.
- No cross-channel identity resolution, deanonymization, IP/device inference, account ownership inference, or automated enforcement is performed.
- Display names are not verified stable identities.
- No new persistent raw-message storage is added. Relationship export includes limited explanatory examples but not full chat transcripts.
- Existing evidence exports may contain public chat text and remain operator-initiated.
- No paid services, external AI, cloud database, or third-party enrichment are enabled.

## Verification checklist
1. Deploy from merged main and load an authorized test livestream.
2. Test benign repeated phrases, shared legitimate links, and simultaneous bursts for false positives.
3. Confirm relationship rows update during scanning and reset on a new scan.
4. Confirm exports contain caveats and do not contain full chat transcripts.
5. Confirm review coverage changes only after human labels are applied.
6. Test Android and desktop browsers.
7. Confirm no relationship signal triggers moderation actions automatically.

## Not claimed
This is not a validated coordination detector, identity system, or predictive classifier. Human review and a labeled evaluation dataset are required before making performance claims.
