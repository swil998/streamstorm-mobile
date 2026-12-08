# StreamStorm Version 9 — Version Manager
## Implementation status and operating instructions

### Purpose
Version 9 introduces an in-app Application Versions panel so the operator can inspect known builds and open a separately deployed preview without repeatedly navigating GitHub and Cloudflare.

### Implemented in this development branch
- Added an Application versions panel to the main StreamStorm dashboard.
- Added a version catalog at /versions/manifest.json.
- Catalog entries identify the known production baseline, Revision 8, and this Version 9 development branch.
- Each entry displays its status and description.
- The operator can save an HTTPS preview URL for a version in the current browser and open that preview.
- Saved preview URLs are stored in browser localStorage on that device only.
- The interface does not silently change production or merge branches.

### Important current limitations
This is the first safe version-library interface, not yet a complete rollback/deployment control plane.
- Opening a version means navigating to a separate deployment URL. It does not replace production code.
- Revision 8's actual Cloudflare preview URL has not yet been verified; the catalog deliberately leaves it blank.
- Version 9 is a development branch and is not deployed or production-approved.
- The production baseline URL in the catalog is a reference address; verify that it resolves in the Cloudflare account before relying on it.
- A true Make Active / Restore operation requires immutable release artifacts, a server-side release registry, deployment authorization, health checks, and an atomic production pointer or deployment rollback integration. Do not simulate this with localStorage.
- Browser-local preview URLs are not shared across devices and are not authoritative release records.

### Required next milestones
1. Verify the Revision 8 deployment URL from Cloudflare Pages deployment details or deployment logs.
2. Add automated tests for the version catalog and URL validation.
3. Create immutable version snapshots/releases with commit SHA, build status, deployment URL, and release notes.
4. Add authenticated server-side release-management endpoints. Restrict production activation to an explicitly authorized administrator.
5. Implement preview-first activation: deploy candidate, run health checks, require explicit confirmation, then switch production.
6. Implement rollback to the last known healthy release, with audit history and confirmation.
7. Preserve user data and secrets independently of application code versions. Never roll back or overwrite database contents as a side effect of switching application code.
8. Test on the target Android browser before production approval.

### Safe operating procedure
- Keep the Version 9 branch separate from main.
- Do not merge or deploy to production until the dashboard, API, OAuth, TrollScope, Chaos navigation, and emergency-stop behavior have been tested.
- If a preview URL is unknown, leave it blank rather than guessing.
- Only use verified HTTPS deployment URLs.
- Treat GitHub checks as build/validation evidence, not proof that every feature works on a phone.

### Current GitHub development branch
feature/streamstorm-v9-version-manager

### Revision 8 reference
PR #9: https://github.com/swil998/streamstorm-mobile/pull/9
Revision 8 remains separate and unmerged. Its previous Cloudflare preview address supplied in chat was unverified and must not be reused as a confirmed address.
