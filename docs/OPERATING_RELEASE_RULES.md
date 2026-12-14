# StreamStorm operating and release rules

Effective: 14 December 2026

## Production-first change policy

- The only application target is the existing fully operational StreamStorm application: https://streamstorm-mobile.pages.dev/.
- When the operator gives an implementation instruction, make the change in the existing application source and deploy it to the existing production application. Do not create replacement applications, separate test apps, trial builds, preview releases, or feature-version detours.
- Do not use pull requests or ask the operator to review/merge pull requests. Do not create new pull requests. Changes are made directly to the production branch and validated through the normal production deployment workflow.
- Do not ask the operator to test a separate preview. The in-app Version Manager and Cloudflare production revision history are the rollback mechanism. Preserve working revisions so the operator can select a prior production revision if necessary.
- Keep the current app architecture, OAuth, D1 bindings/schema, Cloudflare configuration, and existing working features intact unless a requested change specifically requires modifying them.
- The operator is mobile-only. Give phone-friendly instructions only when a manual action is genuinely unavoidable.

## Revision naming

- This release is StreamStorm revision **3.1.4**.
- Increment the in-app revision label for each approved release. Never label a release as production-active until the production deployment has actually succeeded.
- Keep the Version Manager and production rollback history available.

## Delivery discipline

- Execute approved changes directly; do not repeatedly re-plan settled requirements.
- Validate source and deployment health without creating a separate user-facing trial version.
- Report clearly what was changed, what passed, and whether the existing production deployment is confirmed live.
- Never claim a deployment succeeded until Cloudflare reports it successful.

## Development documentation format

- Save StreamStorm development notes and progress reports as plain-text `.txt` files in the project Library under `/StreamStorm/Development/`.
- If Word document generation is unavailable or causes problems, create and save the notes as `.txt` without delaying implementation.
