# Cloudflare Workers migration (preview)
 
Existing Next.js 16.4.6 app; OpenNext 1.21.0 and Wrangler 4.173.1, pinned. No DNS changes, no database, no paid bindings, no R2/KV setup. Existing Vercel build and npm ci remain available. The Cloudflare tooling is installed separately by cf:setup because the migration environment could not reach npm to regenerate package-lock.json; its transitive dependency resolution is not yet locked. Once npm access is available, install the two pinned packages as dev dependencies, commit the regenerated lock, and remove the temporary bootstrap step.

## Dashboard (Workers, not Pages)

1. Open Workers & Pages, Create application, Import a repository.
2. Authorize TFLivesStudio/TFLClientWEB and select migration/cloudflare-workers as the production branch for this **test Worker only**.
3. Worker name: tflclientweb (must match wrangler.jsonc); root directory: ./; build command: npm run cf:prepare; deploy command: npm run cf:deploy.
4. Build variable NODE_VERSION=24; keep automatic dependency installation enabled. Keep other branch deployments disabled during migration.
5. Use the workers.dev URL first. Optional runtime secret VIRUSTOTAL_API_KEY: configure via Settings > Variables and Secrets, never a build variable or NEXT_PUBLIC_ variable.
6. Stay on Workers Free. Verify the compressed Worker fits the 3 MiB limit; check CPU, subrequest counts and cache hit rates under realistic traffic. Do not upgrade automatically. No deployment or runtime validation has been completed by the migration environment.

## Local verification (Node 24)
 
    npm ci
    npm run lint
    npm run typecheck
    npm test
    npm run cf:prepare
    npm run cf:check
    npm run cf:preview
    # In another terminal, with the Worker running on port 8787:
    npm run cf:smoke

Check ES/EN routes, deep links, release filters/pagination, download links, signed Selection catalog/manifests, security headers, images, robots, sitemap, and optional VirusTotal. Use the existing browser tests against Next.js and compare the Worker preview separately. Review workerd errors, particularly experimental Node proxy compatibility, Ed25519, bundle size, and 10 ms Free CPU budget. Test cache after repeat requests and after expiry; Cache API is regional and may evict earlier. GitHub and VirusTotal availability/quotas remain separate from Cloudflare. Existing local WebP/PNG images are served without runtime resizing in Cloudflare builds.

AJV standalone validators are generated from the original schemas before dev/build/test/typecheck; signatures and trust anchor remain unchanged. Cloudflare's regional Cache API is used for successful upstream responses with a known bounded size (900 s or 3600 s), not global durable ISR; sitemap is generated on request in Workers. No user data or private API keys are used as cache keys. Static assets bypass Worker where Cloudflare routing permits.

## Automated verification

The branch-only GitHub Actions workflow (Cloudflare preview checks) runs lint, types, unit tests, the adapter build, Wrangler dry-run, and local workerd smoke tests. No Cloudflare credentials, deployment, production-domain or main-branch writes are performed. A passing local smoke test is not proof of production Free-plan CPU or upstream availability.

## Cutover (only after acceptance)

Keep Vercel and DNS untouched until preview is accepted. Set TFL_INDEXING=1 in wrangler.jsonc and deploy, then configure launcher.tflives.com as a custom domain. Cloudflare previews remain noindex by host, including workers.dev. Validate canonical and robots on the official domain. Retain a rollback path to Vercel. Do not merge this branch until compatibility and the Free plan are validated.

References: https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/ and https://opennext.js.org/cloudflare/get-started.
