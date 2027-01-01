/**
 * Static site for Cloudflare Workers assets.
 * Every old path 301s to /. The landing page is the only HTML document.
 * Deploy only when asked. This config does not change DNS.
 */
interface Env {
  ASSETS: Fetcher;
  /** Service binding to padel-holidays-api, so same-origin /api still works if a caller hits this Worker. */
  API?: Fetcher;
}

const keptExact = new Set([
  "/",
  "/robots.txt",
  "/sitemap.xml",
  "/favicon.ico",
  "/favicon.svg",
  "/favicon-16.png",
  "/favicon-32.png",
  "/apple-touch-icon.png",
  "/icon-512.png",
  "/og.jpg",
  "/logos/ph-primary-reverse.svg",
  "/fonts/bricolage-grotesque.woff2",
  "/fonts/inter.woff2",
  "/fonts/OFL-BricolageGrotesque.txt",
  "/fonts/OFL-Inter.txt"
]);

export function isKeptAsset(pathname: string): boolean {
  return keptExact.has(pathname);
}

export function shouldRedirectToHome(pathname: string): boolean {
  if (pathname === "/" || pathname === "") return false;
  if (isKeptAsset(pathname)) return false;
  return true;
}

export async function handleSiteRequest(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);

  if (url.pathname.startsWith("/api/") && env.API) return env.API.fetch(request);

  if (url.pathname === "/index.html" || url.pathname === "/index.html/") {
    return Response.redirect(new URL("/", url.origin).toString(), 301);
  }

  if (shouldRedirectToHome(url.pathname)) {
    return Response.redirect(new URL("/", url.origin).toString(), 301);
  }

  return env.ASSETS.fetch(request);
}

export default {
  fetch: handleSiteRequest
};
