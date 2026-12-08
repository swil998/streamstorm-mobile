import fs from "node:fs";
import assert from "node:assert/strict";

const html = fs.readFileSync("index.html", "utf8");
assert.ok(html.includes('id="versionManager"'), "Version Manager panel is present");
assert.ok(html.includes('id="versionList"'), "Version list mount point is present");
assert.ok(!html.includes("<main>\\n<section"), "No literal escaped newline may appear before the version panel");
assert.ok(html.includes('fetch("/versions/manifest.json"'), "Dashboard loads the version catalog");
assert.ok(html.includes("open.disabled=!getUrl()"), "Preview button reflects a saved URL");
assert.ok(html.includes("open.disabled=!getUrl();note.textContent"), "Saving a URL refreshes the preview button");

const manifest = JSON.parse(fs.readFileSync("versions/manifest.json", "utf8"));
assert.equal(manifest.application, "StreamStorm");
assert.ok(Array.isArray(manifest.versions) && manifest.versions.length >= 2);
const ids = new Set();
for (const version of manifest.versions) {
  assert.ok(version.id && version.label, "Each version needs an id and label");
  assert.ok(!ids.has(version.id), "Version ids must be unique");
  ids.add(version.id);
  assert.ok(typeof version.preview_url === "string");
  assert.ok(!version.preview_url || version.preview_url.startsWith("https://"), "Preview URLs must be HTTPS or blank");
}
assert.ok(ids.has("revision-8"), "Revision 8 remains listed");
assert.ok(ids.has("v9-version-manager"), "Version 9 remains listed");
console.log("Version Manager catalog and UI checks passed.");
