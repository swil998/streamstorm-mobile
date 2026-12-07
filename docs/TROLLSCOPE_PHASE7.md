# TrollScope 7.0 — Language Intelligence & Visual Review Indicators

## Implemented
- Added a local, browser-side phrase dictionary covering profanity, sexual language, insults/harassment, racist or hateful phrases, drug-related terms, and threats/harmful language.
- Added category-level counts to the Word & Phrase Intelligence section.
- Added a color-coded indicator beside each username in the Individual Username Assessments table:
  - Green: no flagged behavior observed.
  - Yellow: one or two low-level flagged messages.
  - Orange: multiple/repeated flagged behavior.
  - Red: high behavior-indicator score or repeated severe-language hits.
- Language-category hits contribute modestly to the existing behavior indicator score.
- Severe categories are review-priority signals, not automatic conclusions.
- Dictionary matching uses normalized whole phrases and remains intentionally editable in code.

## Safeguards and limitations
- Colors indicate review priority, not a determination that a person is a troll.
- Language can be quoted, discussed academically, reclaimed, used in lyrics, or used in counterspeech; context may change interpretation.
- The phrase list is not exhaustive and cannot reliably interpret sarcasm, dialect, coded language, or context.
- No automated moderation, deletion, timeout, blocking, or punitive action was added.
- No raw chat text is added to longitudinal profile storage by this change.
- All analysis remains local in the browser and uses messages already retrieved by the authorized scan.

## Validation
- Implementation committed to a feature branch; pull request and merge are pending.
- Production deployment and live YouTube end-to-end testing remain unverified.
