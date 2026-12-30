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

assert.match(html, /value="operator">Application Operator Report/);
assert.match(html, /const buildOperatorReport=/);
assert.match(html, /MEAN SCORE ACROSS AVAILABLE SCAN RECORDS/);
assert.match(html, /raw-score change vs earlier mean/);
assert.match(html, /PRIOR ALL-SCAN NORMALIZED SIGNAL RATE/);
assert.match(html, /direction vs all earlier scans/);
assert.match(html, /Raw message text from earlier scans is not stored/);
assert.match(html, /Complete captured message ledger/);
assert.match(html, /window\.trollScopeFinalizeReports=/);
assert.match(html, /reportFinalizedNotice/);
assert.match(html, /historySavedForScan=false;active=true/);
assert.match(html, /p\.scans\.push\(one\);p\.lastObserved/);
assert.doesNotMatch(html, /p\.scans=p\.scans\.slice\(-30\)/);
const workspace = fs.readFileSync("operator-workspace.js", "utf8");
assert.match(workspace, /const moduleLabel/);
assert.match(workspace, /Save Module Layout/);
assert.match(workspace, /Restore Default Layout/);
assert.match(workspace, /pointermove/);
const multiWorkspace = fs.readFileSync("workspace.html", "utf8");
assert.match(multiWorkspace, /id="saveLayout"/);
assert.match(multiWorkspace, /textContent="Move up"/);
assert.match(multiWorkspace, /textContent="Move down"/);
const securityPage = fs.readFileSync("security.html", "utf8");
assert.match(securityPage, /operator-workspace\.js\?v=2/);

console.log("TrollScope polling, report finalization, longitudinal history, and module layout checks passed.");
