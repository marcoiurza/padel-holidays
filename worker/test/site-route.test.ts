import { describe, expect, it } from "vitest";
import { handleSiteRequest } from "../../site/src/index";

const shellHtml = "<!doctype html><title>quote shell</title>";

/** Mimics Workers html_handling = auto-trailing-slash for the quote shell. */
function assets() {
  const calls: string[] = [];
  const env = {
    ASSETS: {
      fetch: async (input: Request) => {
        const path = new URL(input.url).pathname;
        calls.push(path);
        if (path === "/q/_/index.html") {
          return Response.redirect("https://preview.test/q/_/", 307);
        }
        if (path === "/q/_/") {
          return new Response(shellHtml, { status: 200, headers: { "content-type": "text/html; charset=utf-8" } });
        }
        return new Response(`asset ${path}`, { status: 200 });
      }
    }
  };
  return { env: env as Parameters<typeof handleSiteRequest>[1], calls };
}

describe("site quote routing", () => {
  it("serves the shell for /q/<token> and /q/<token>/ without redirecting", async () => {
    for (const path of ["/q/ph-token", "/q/ph-token/"]) {
      const { env, calls } = assets();
      const res = await handleSiteRequest(new Request(`https://preview.test${path}?paid=1`), env);
      expect(res.status).toBe(200);
      expect(res.headers.get("location")).toBeNull();
      expect(await res.text()).toBe(shellHtml);
      expect(calls).toEqual(["/q/_/"]);
    }
  });

  it("does not rewrite the shell path itself", async () => {
    for (const path of ["/q/_", "/q/_/"]) {
      const { env, calls } = assets();
      const res = await handleSiteRequest(new Request(`https://preview.test${path}`), env);
      expect(res.status).toBe(200);
      expect(res.headers.get("location")).toBeNull();
      expect(calls).toEqual([path]);
    }
  });
});
