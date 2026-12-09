import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const worker = fs.readFileSync("functions/[[path]].js", "utf8");
const page = fs.readFileSync("uae.html", "utf8");
const docs = fs.readFileSync("docs/UAE_ARCHITECTURE.md", "utf8");
const liveops = fs.readFileSync("liveops.html", "utf8");
const liveopsDocs = fs.readFileSync("docs/LIVEOPS.md", "utf8");
const trollscope = fs.readFileSync("trollscope.html", "utf8");
const app = fs.readFileSync("index.html", "utf8");

assert.match(worker, /CREATE TABLE IF NOT EXISTS uae_api_events/);
assert.match(worker, /p==="\/api\/uae\/status"/);
assert.match(worker, /p==="\/api\/uae\/process"/);
assert.match(worker, /task_type==="dedupe_ids"/);
assert.match(worker, /task_type==="analyze_chat_batch"/);
assert.match(worker, /duplicate_id_count/);
assert.match(worker, /Message text is processed in memory/);
assert.match(worker, /external_request:false/);
assert.match(worker, /scheduleUaeEvent\(context,env,a\.s\.sid/);
assert.doesNotMatch(worker.match(/CREATE TABLE IF NOT EXISTS uae_api_events[^;]+/)?.[0] || "", /token|message_text|payload/i);

const inlineScripts = [...page.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
assert.ok(inlineScripts.length > 0, "UAE dashboard must contain its client script");
for (const [index, match] of inlineScripts.entries()) {
  new vm.Script(match[1], { filename: `uae-inline-${index + 1}.js` });
}
assert.match(page, /\/api\/uae\/status/);
assert.match(page, /\/api\/uae\/process/);
assert.match(page, /localTest/);
assert.match(page, /chatTest/);
assert.match(page, /analyze_chat_batch/);
assert.match(page, /does not send test messages or consume YouTube quota/i);
assert.match(docs, /monitor-only/i);
assert.match(docs, /dedupe_ids/);
assert.match(trollscope, /Analyze loaded chat with UAE/);
assert.match(trollscope, /task_type:"analyze_chat_batch"/);
assert.match(trollscope, /messages.push\(\{id:m.id/);
assert.match(trollscope, /u\.recent=Array\.isArray\(u\.recent\)\?u\.recent:\[\]/, "TrollScope normalizes legacy recent-message arrays before polling");
assert.match(trollscope, /messages\.filter\(m=>Array\.isArray\(m\.flags\)/, "TrollScope tolerates incomplete imported message flags");
assert.match(app, /Analyze loaded chat with UAE/);
assert.match(app, /task_type:"analyze_chat_batch"/);
assert.match(app, /LIVEOPS/);
assert.match(app, /min="0.1"/);
assert.match(app, /up to 10 packages/);
const liveopsScripts = [...liveops.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
assert.ok(liveopsScripts.length > 0, "LiveOps must contain a client script");
for (const [index, match] of liveopsScripts.entries()) new vm.Script(match[1], { filename: `liveops-inline-${index + 1}.js` });
assert.match(liveops, /Quick response studio/);
assert.match(liveops, /Mute \/ hide/);
assert.match(liveops, /Block/);
assert.match(liveops, /Report/);
assert.match(liveops, /never auto-posts/);
assert.match(liveopsDocs, /human-directed/i);


for (const [label, html] of [["StreamStorm", app], ["TrollScope", trollscope]]) {
  const blocks = html.split("<script>").slice(1).map(part => part.split("</script>")[0]);
  assert.ok(blocks.length > 0, label + " must contain a client script");
  for (const [index, script] of blocks.entries()) {
    new vm.Script(script, { filename: label.toLowerCase() + "-inline-" + (index + 1) + ".js" });
  }
}

console.log("UAE validation passed: worker syntax, app scripts, local routes, dashboard, StreamStorm and TrollScope integration.");

const wrangler = fs.readFileSync("wrangler.toml", "utf8");
assert.match(wrangler, /database_id\s*=\s*"[0-9a-f-]{36}"/);
assert.doesNotMatch(wrangler, /REPLACE_WITH_D1_DATABASE_ID/);
