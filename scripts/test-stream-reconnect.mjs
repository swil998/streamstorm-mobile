import assert from "node:assert/strict";
import fs from "node:fs";

const backend = fs.readFileSync("functions/[[path]].js", "utf8");
const main = fs.readFileSync("index.html", "utf8");
const troll = fs.readFileSync("trollscope.html", "utf8");

assert.match(backend, /liveChat\/messages\/stream/);
assert.match(backend, /pageToken/);
assert.match(backend, /reconnect_delay_ms:0/);
assert.match(backend, /retry_after_ms:500/);
assert.match(backend, /STREAM_NETWORK_ERROR/);
assert.match(backend, /const transient=.*upstreamStatus/);

for (const [name, source] of [["StreamStorm", main], ["TrollScope", troll]]) {
  assert.match(source, /Math\.max\(0,Number\(d\.reconnect_delay_ms\)\|\|0\)/, name + " must not add a fixed reconnect delay");
  assert.match(source, /Math\.min\(60000,Math\.max\(500,Number\(e\.retryAfterMs\)\|\|500\)\*Math\.pow\(2,rateLimitRetries-1\)\)/, name + " must back off only after YouTube throttles");
  assert.match(source, /Math\.min\(15000,500\*Math\.pow\(2,rateLimitRetries-1\)\)/, name + " must recover transient transport failures");
  assert.match(source, /STREAM_NETWORK_ERROR/);
}
assert.match(main, /url\.startsWith\("\/api\/chat\/stream"\)\?35000:15000/);
console.log("Adaptive live-chat reconnect tests passed: zero artificial delay, 500 ms initial throttle retry, exponential backoff, transient recovery, and 35 s stream request timeout.");
