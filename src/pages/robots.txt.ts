import type { APIRoute } from "astro";
import { isPreview } from "../data/site";
import liveRobots from "../../public/robots.txt?raw";

export const GET: APIRoute = () => {
  const body = isPreview
    ? "User-agent: *\nDisallow: /\n\n# Preview build. Ship a launch build with PUBLIC_PREVIEW=false.\n"
    : liveRobots;
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" }
  });
};
