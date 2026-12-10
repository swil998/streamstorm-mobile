import assert from "node:assert/strict";
import fs from "node:fs";

const main = fs.readFileSync("index.html", "utf8");
const backend = fs.readFileSync("functions/[[path]].js", "utf8");

assert.match(main, /id="packageDelay" type="number" min="0"[^>]*value="0"/,
  "Outgoing queue must default to zero additional delay.");
assert.doesNotMatch(main, /Math\.max\(0\.1/,
  "The app must not enforce a 100 ms minimum send interval.");
assert.match(main, /function sendOutgoingMessage\(/,
  "All outgoing queue messages must use the serialized sender.");
assert.match(main, /youtube_response_ms/,
  "The UI must consume measured YouTube response latency.");
assert.match(backend, /d\.__youtube_response_ms=youtubeResponseMs/,
  "The API must expose actual upstream YouTube response time.");
assert.match(backend, /youtube_response_ms:d\.__youtube_response_ms/,
  "The outgoing message endpoint must return the measured response time.");
assert.equal(/id="quotaSaver" type="checkbox" checked/.test(main), false, "Live chat monitoring should start by default unless the operator explicitly enables quota saver mode.");
assert.match(main, /if\(!\$\("quotaSaver"\)\.checked\)\$\("startMonitoring"\)\.click\(\)/, "Loading a stream should automatically start live chat monitoring by default.");
assert.match(main, /function pauseIncomingForOutgoing\(/,
  "Outgoing queue must pause incoming chat monitoring.");
assert.match(main, /streamstorm\.outgoingPriority\.v1/,
  "Outgoing priority must coordinate across tabs.");
assert.match(main, /id="liveChatPanel"/,
  "The main dashboard must contain a prominent live-chat panel.");
assert.ok(main.indexOf('id="liveChatPanel"') < main.indexOf('4 · Saved moderation messages'),
  "Live chat panel must appear near the top of the main dashboard.");
assert.match(main, /function resumeIncomingAfterOutgoing\(/,
  "Incoming monitoring must resume after outgoing queue completes or is cancelled.");

const scripts = [...main.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
assert.ok(scripts.length, "Main dashboard scripts must exist.");
for (const [index, match] of scripts.entries()) {
  new Function(match[1]);
  console.log("Main dashboard script " + (index + 1) + ": syntax OK");
}
console.log("Outgoing priority regression checks passed.");

assert.doesNotMatch(main, /packageQueue\.length\s*>=\s*500|packageQueue\.length\s*\+\s*lines\.length\s*>\s*500/,
  "Outgoing queue must not impose an arbitrary 500-message cap.");
assert.doesNotMatch(main, /new Set\(\$\("packageLines"\)|new Set\(lines\)/,
  "Intentional duplicate messages must be preserved.");
assert.doesNotMatch(main, /packageDurationTimer|packageDuration/,
  "Outgoing queue must not have an arbitrary maximum run time.");
assert.doesNotMatch(main, /confirm\("Send this message/,
  "Single-message sends must not require per-message approval.");
assert.match(main, /START SENDING QUEUE/,
  "The operator starts the queued batch with one explicit action.");
