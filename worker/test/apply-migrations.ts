import { env } from "cloudflare:test";
import migration from "../migrations/0001_init.sql?raw";
import migration2 from "../migrations/0002_padel_only.sql?raw";

const statements = `${migration}\n${migration2}`
  .split(";")
  .map((sql) => sql.trim())
  .filter(Boolean);

await env.DB.batch(statements.map((sql) => env.DB.prepare(sql)));
