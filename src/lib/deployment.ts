/** Keep Vercel's existing production behavior. Workers previews are noindex by default. */
export function indexable(host: string | null, env: Readonly<Record<string, string | undefined>> = process.env): boolean {
  if (env.TFL_CLOUDFLARE === "1") {
    return env.TFL_INDEXING === "1" && host?.toLowerCase() === "launcher.tflives.com";
  }
  return env.VERCEL_ENV === "production";
}
