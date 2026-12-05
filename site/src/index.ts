/**
 * Static site for Cloudflare Workers assets.
 * Asset hosting does not apply public/_redirects, so quote links are rewritten here.
 * Deploy only when asked. This config does not change DNS.
 */
interface Env {
  ASSETS: Fetcher;
}

/** `/q/<token>` reads the token in the browser. The HTML is the static shell at `/q/_/`. */
export function quoteShellRequest(request: Request): Request | null {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/$/, "") || "/";
  const match = path.match(/^\/q\/([^/]+)$/);
  if (!match || match[1] === "_") return null;
  url.pathname = "/q/_/";
  return new Request(url.toString(), request);
}

export async function handleSiteRequest(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/$/, "") || "/";

  if (path === "/destinations/spain") {
    url.pathname = "/destinations/costa-blanca";
    return Response.redirect(url.toString(), 301);
  }

  const shell = quoteShellRequest(request);
  if (shell) return env.ASSETS.fetch(shell);

  return env.ASSETS.fetch(request);
}

export default {
  fetch: handleSiteRequest
};
