import { env } from "cloudflare:test";
import migration from "../migrations/0001_init.sql?raw";

const statements = migration
  .split(";")
  .map((sql) => sql.trim())
  .filter(Boolean);

await env.DB.batch(statements.map((sql) => env.DB.prepare(sql)));
