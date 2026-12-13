type RevalidatingInit = RequestInit & { next?: { revalidate: number } };
/** Cache only successful public upstream responses; never store authentication headers. */
export async function upstreamFetch(
  url: string, init: RevalidatingInit, fetcher: typeof fetch = fetch,
): Promise<Response> {
  // Preserve Next's native cache and injected test fetchers outside Workers.
  const workerCache = (globalThis.caches as (CacheStorage & { default?: Cache }) | undefined)?.default;
  if (process.env.TFL_CLOUDFLARE !== "1" || !workerCache || fetcher !== fetch) {
    return fetcher(url, init);
  }
  const { next, ...requestInit } = init;
  const ttl = next?.revalidate ?? 0;
  if (!ttl) return fetcher(url, requestInit);
  // Synthetic, canonical cache key: no API key, query from visitors, or credentials.
  const key = new Request("https://launcher.tflives.com/__tfl_upstream_cache/v1/" + encodeURIComponent(url));
  try {
    const hit = await workerCache.match(key);
    if (hit) return hit;
  } catch { /* Cache failures must not break the upstream request. */ }
  const response = await fetcher(url, requestInit);
  const declaredSize = Number(response.headers.get("content-length"));
  // Bound cache writes; unknown-size responses still flow to the original parser.
  if (response.ok && declaredSize > 0 && declaredSize <= 2 * 1024 * 1024 && !response.headers.has("set-cookie")) {
    try {
      const copy = response.clone();
      const headers = new Headers(copy.headers);
      headers.set("Cache-Control", "public, max-age=" + ttl);
      headers.delete("Vary");
      headers.delete("Content-Encoding");
      headers.delete("Content-Length");
      await workerCache.put(key, new Response(copy.body, {
        status: copy.status, statusText: copy.statusText, headers,
      }));
    } catch { /* Cache is an optimization, not a source of truth. */ }
  }
  return response;
}
