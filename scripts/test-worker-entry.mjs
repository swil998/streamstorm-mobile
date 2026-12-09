import assert from "node:assert/strict";

const { default: worker } = await import("../worker.js");
const calls = [];
const env = {
  DB: {
    prepare(sql) {
      calls.push(sql);
      return { run: async () => ({ success: true }) };
    }
  },
  ASSETS: {
    fetch: async request => new Response("asset-fallback:" + new URL(request.url).pathname)
  }
};

const health = await worker.fetch(new Request("https://streamstorm.test/health"), env, {});
assert.equal(health.status, 200);
assert.deepEqual(await health.json(), { ok: true, service: "StreamStorm Pages API", version: "2.1-multi-account" });
assert.ok(calls.length >= 4, "D1 bootstrap tables are initialized before API handling");

const staticResponse = await worker.fetch(new Request("https://streamstorm.test/"), env, {});
assert.equal(await staticResponse.text(), "asset-fallback:/");
console.log("Worker entrypoint smoke tests passed: health route, D1 bootstrap, and static asset fallback.");
