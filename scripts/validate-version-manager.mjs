import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const html = fs.readFileSync("index.html", "utf8");
assert.match(html, /id="versionManager"/, "Version Manager panel must exist");
assert.match(html, /id="versionList"/, "Version list mount point must exist");
assert.doesNotMatch(html, /<main>\\\\n<section/, "HTML must not contain a literal escaped newline before the version panel");

const inlineScripts = [...html.matchAll(/<script\\b[^>]*>([\\s\\S]*?)<\\/script>/gi)]
  .map(match => match[1])
  .filter(source => source.trim());
assert.ok(inlineScripts.length, "At least one inline application script must exist");
for (const source of inlineScripts) new vm.Script(source);

const manifest = JSON.parse(fs.readFileSync("versions/manifest.json", "utf8"));
assert.equal(manifest.application, "StreamStorm");
assert.ok(Array.isArray(manifest.versions) && manifest.versions.length >= 2);
const ids = new Set();
for (const version of manifest.versions) {
  assert.ok(version.id && version.label, "Each version needs an id and label");
  assert.ok(!ids.has(version.id), "Version ids must be unique");
  ids.add(version.id);
  assert.ok(typeof version.preview_url === "string", "Preview URL must be a string");
  assert.ok(!version.preview_url || version.preview_url.startsWith("https://"), "Preview URLs must be HTTPS or blank");
}
assert.ok(ids.has("revision-8"), "Revision 8 must remain in the version catalog");
assert.ok(ids.has("v9-version-manager"), "Version 9 must remain in the version catalog");
console.log("Version Manager checks passed.");
