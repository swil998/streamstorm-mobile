import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const html = fs.readFileSync("trollscope.html", "utf8");
assert.match(html, /u\.recent=Array\.isArray\(u\.recent\)\?u\.recent:\[\]/);
assert.match(html, /u\.gaps=Array\.isArray\(u\.gaps\)\?u\.gaps:\[\]/);
assert.match(html, /messages\.filter\(m=>Array\.isArray\(m\.flags\)/);
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
assert.ok(scripts.length, "TrollScope client script is present");
for (const [i, match] of scripts.entries()) vm.runInNewContext("new Function(" + JSON.stringify(match[1]) + ")", {}, { timeout: 1000 });
console.log("TrollScope polling regression checks passed.");
