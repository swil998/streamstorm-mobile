import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const html = fs.readFileSync("index.html", "utf8");
assert.ok(html.includes('id="versionManager"'));
assert.ok(html.includes('id="versionList"'));
assert.ok(!html.includes("<main>\\n<section"), "No literal escaped newline may appear before the version panel");

const scriptStart = html.indexOf("<script>");
const scriptEnd = html.indexOf("</script>", scriptStart);
assert.ok(scriptStart >= 0 && scriptEnd > scriptStart, "Inline application script must exist");
const inlineScript = html.slice(scriptStart + "<script>".length, scriptEnd);
new vm.Script(inlineScript);

const manifest = JSON.parse(fs.readFileSync("versions/manifest.json", "utf8"));
assert.equal(manifest.application, "StreamStorm");
assert.ok(Array.isArray(manifest.versions) && manifest.versions.length >= 2);
const ids = new Set();
for (const version of manifest.versions) {
  assert.ok(version.id && version.label);
  assert.ok(!ids.has(version.id), "Version ids must be unique");
  ids.add(version.id);
  assert.ok(typeof version.preview_url === "string");
  assert.ok(!version.preview_url || version.preview_url.startsWith("https://"), "Preview URLs must be HTTPS or blank");
}
assert.ok(ids.has("revision-8"));
assert.ok(ids.has("v9-version-manager"));
console.log("Version Manager checks passed.");
