import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const notice =
  "This is a padel programme only. It is not a package holiday. Your accommodation is booked and paid separately with the venue.";

const banned = [
  new RegExp("\\b" + ["pack", "age"].join("") + "s?\\b", "i"),
  /all[-\s]?inclusive/i,
  /all in one price/i,
  /\ball-in\b/i,
  /combined deal/i,
  /holiday package/i
];

const skip = new Set([
  join(root, "scripts", "lint-copy.mjs"),
  join(root, "worker", "src", "copy-guard.ts")
]);

function files(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === "dist" || name === ".git") continue;
    const path = join(dir, name);
    if (skip.has(path)) continue;
    const stat = statSync(path);
    if (stat.isDirectory()) files(path, out);
    else if (/\.(astro|ts|tsx|md)$/.test(name)) out.push(path);
  }
  return out;
}

const roots = [join(root, "src"), join(root, "worker", "src"), join(root, "README.md"), join(root, "docs")];
const hits = [];
for (const start of roots) {
  const list = statSync(start).isDirectory() ? files(start) : [start];
  for (const path of list) {
    const text = readFileSync(path, "utf8").split(notice).join("");
    for (const pattern of banned) {
      const match = text.match(pattern);
      if (match) hits.push(`${path}: ${match[0]}`);
    }
  }
}

if (hits.length) {
  console.error("Banned sales wording in user-facing copy:");
  for (const hit of hits) console.error(hit);
  process.exit(1);
}
console.log("Copy lint passed.");
