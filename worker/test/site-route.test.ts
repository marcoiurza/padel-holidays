import { describe, expect, it } from "vitest";
import { handleSiteRequest } from "../../site/src/index";

function assets() {
  const calls: string[] = [];
  const env = {
    ASSETS: {
      fetch: async (input: Request) => {
        const path = new URL(input.url).pathname;
        calls.push(path);
        if (path === "/") {
          return new Response("<!doctype html><title>Padel Holidays is closing · Domains for sale</title>", {
            status: 200,
            headers: { "content-type": "text/html; charset=utf-8" }
          });
        }
        return new Response(`asset ${path}`, { status: 200 });
      }
    }
  };
  return { env: env as Parameters<typeof handleSiteRequest>[1], calls };
}

describe("closure site routing", () => {
  it("serves the landing page at /", async () => {
    const { env, calls } = assets();
    const res = await handleSiteRequest(new Request("https://preview.test/"), env);
    expect(res.status).toBe(200);
    expect(res.headers.get("location")).toBeNull();
    expect(await res.text()).toContain("Domains for sale");
    expect(calls).toEqual(["/"]);
  });

  it("301s old paths, quote links and trailing-slash variants to /", async () => {
    const paths = [
      "/book",
      "/book/",
      "/enquire",
      "/enquire/",
      "/q/ph-token",
      "/q/ph-token/",
      "/destinations/watamu",
      "/destinations/watamu/",
      "/kenya",
      "/trips/full-match",
      "/legal/privacy"
    ];
    for (const path of paths) {
      const { env, calls } = assets();
      const res = await handleSiteRequest(new Request(`https://preview.test${path}`), env);
      expect(res.status).toBe(301);
      expect(res.headers.get("location")).toBe("https://preview.test/");
      expect(calls).toEqual([]);
    }
  });

  it("still serves the assets the landing page needs", async () => {
    for (const path of ["/robots.txt", "/sitemap.xml", "/favicon.svg", "/apple-touch-icon.png", "/og.jpg"]) {
      const { env, calls } = assets();
      const res = await handleSiteRequest(new Request(`https://preview.test${path}`), env);
      expect(res.status).toBe(200);
      expect(calls).toEqual([path]);
    }
  });
});
