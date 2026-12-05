import type { APIRoute } from "astro";
import { isPreview, siteUrl } from "../data/site";

export const GET: APIRoute = () => {
  const body = isPreview
    ? "User-agent: *\nDisallow: /\n\n# Preview build. Ship a launch build with PUBLIC_PREVIEW=false.\n"
    : `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`;
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" }
  });
};
