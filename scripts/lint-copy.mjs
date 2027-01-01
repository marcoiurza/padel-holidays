import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;

const banned = [
  /\bluxury\b/i,
  /\bcurated\b/i,
  /\bunforgettable\b/i,
  /\bworld-class\b/i,
  /\belevate\b/i,
  /\biconic\b/i,
  /\bseamless\b/i,
  /\bbespoke\b/i,
  /package holiday/i,
  /all[-\s]?inclusive/i
];

const skip = new Set([join(root, "scripts", "lint-copy.mjs")]);

function files(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === "dist" || name === ".git") continue;
    const path = join(dir, name);
    if (skip.has(path)) continue;
    const stat = statSync(path);
    if (stat.isDirectory()) files(path, out);
    else if (/\.(astro|ts|tsx|md|mjs|toml|css)$/.test(name)) out.push(path);
  }
  return out;
}

const hits = [];
const copyRoots = [join(root, "src"), join(root, "README.md"), join(root, "docs")];

for (const start of copyRoots) {
  const list = statSync(start).isDirectory() ? files(start) : [start];
  for (const path of list) {
    const text = readFileSync(path, "utf8");
    for (const pattern of banned) {
      const match = text.match(pattern);
      if (match) hits.push(`${path}: banned wording ${match[0]}`);
    }
  }
}

if (hits.length) {
  console.error("Banned sales wording in user-facing copy:");
  for (const hit of hits) console.error(hit);
  process.exit(1);
}
console.log("Copy lint passed.");
