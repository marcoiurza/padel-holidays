/**
 * Static site for Cloudflare Workers assets.
 * Asset hosting does not apply public/_redirects, so quote links are rewritten here.
 * Deploy only when asked. This config does not change DNS.
 */
interface Env {
  ASSETS: Fetcher;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/$/, "") || "/";

    if (path === "/destinations/spain") {
      url.pathname = "/destinations/costa-blanca";
      return Response.redirect(url.toString(), 301);
    }

    // /q/<token> is one static shell. The page reads the token from the browser URL.
    if (/^\/q\/[^/]+$/.test(path)) {
      url.pathname = "/q/_/index.html";
      return env.ASSETS.fetch(new Request(url.toString(), request));
    }

    return env.ASSETS.fetch(request);
  }
};
