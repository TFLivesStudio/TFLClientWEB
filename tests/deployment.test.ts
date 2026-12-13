import test from "node:test";
import assert from "node:assert/strict";
import { indexable } from "../src/lib/deployment";
test("Cloudflare preview is never indexable, even if Vercel production flag is inherited", () => {
  assert.equal(indexable("tflclientweb.example.workers.dev", { TFL_CLOUDFLARE: "1", TFL_INDEXING: "1", VERCEL_ENV: "production" }), false);
  assert.equal(indexable("launcher.tflives.com", { TFL_CLOUDFLARE: "1", TFL_INDEXING: "0" }), false);
  assert.equal(indexable("launcher.tflives.com", { TFL_CLOUDFLARE: "1", TFL_INDEXING: "1" }), true);
  assert.equal(indexable(null, { VERCEL_ENV: "production" }), true);
  assert.equal(indexable(null, {}), false);
});
