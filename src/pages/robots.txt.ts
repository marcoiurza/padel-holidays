import type { APIRoute } from "astro";
import { siteUrl } from "../data/site";

export const GET: APIRoute = () => {
  const body = `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`;
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" }
  });
};
