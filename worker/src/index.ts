import { handleRequest, handleScheduled } from "./app";
import type { Env } from "./env";
import { withCors } from "./util";

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return withCors(request, await handleRequest(request, env));
  },
  async scheduled(_event: ScheduledEvent, env: Env, ctx: ExecutionContext) {
    ctx.waitUntil(handleScheduled(env));
  }
};
