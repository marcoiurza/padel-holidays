import type { APIRoute } from "astro";
import { routes, siteUrl } from "../data/site";

export const GET: APIRoute = () => {
  const urls = routes
    .map(
      (route) => `  <url>
    <loc>${route.path === "/" ? `${siteUrl}/` : `${siteUrl}${route.path}`}</loc>
    <lastmod>2026-12-05</lastmod>
  </url>`
    )
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" }
  });
};
