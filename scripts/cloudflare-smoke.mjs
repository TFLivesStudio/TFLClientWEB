import assert from "node:assert/strict";
const base = process.env.TFL_SMOKE_URL || "http://127.0.0.1:8787";
async function request(path) {
  const r = await fetch(new URL(path, base), { signal: AbortSignal.timeout(30000) });
  assert.equal(r.status, 200, path);
  return { r, body: await r.text() };
}
for (const [path, language] of [["/", "es"], ["/en", "en"], ["/descargas", "es"], ["/en/descargas", "en"], ["/selection", "es"], ["/en/ayuda", "en"], ["/novedades", "es"]]) {
  const { r, body } = await request(path);
  assert.match(body, new RegExp('<html[^>]* lang="' + language + '"'), path);
  assert.match(body, /TFL Client/, path);
  assert.match(body, /noindex/i, path);
  assert.equal(r.headers.get("x-content-type-options"), "nosniff", path);
}
const { body: robots } = await request("/robots.txt");
assert.match(robots, /Disallow:\s*\//);
const { body: sitemap } = await request("/sitemap.xml");
assert.match(sitemap, /https:\/\/launcher\.tflives\.com/);
const image = await fetch(new URL("/images/social/tfl-client-es.png", base));
assert.equal(image.status, 200);
assert.match(image.headers.get("content-type") || "", /image\/png/);
console.log("Worker smoke checks passed.");
