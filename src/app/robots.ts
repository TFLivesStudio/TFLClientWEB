import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { indexable } from "@/lib/deployment";
export default async function robots(): Promise<MetadataRoute.Robots> {
  const allow = indexable((await headers()).get("host"));
  return {
    rules: { userAgent: "*", allow: allow ? "/" : undefined, disallow: allow ? undefined : "/" },
    sitemap: "https://launcher.tflives.com/sitemap.xml",
  };
}
