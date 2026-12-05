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
    else if (/\.(astro|ts|tsx|md|mjs|toml)$/.test(name)) out.push(path);
  }
  return out;
}

const oldBundlePrices = [/1[,.]?450/, /1[,.]?950/, /2[,.]?550/, /145[_]?000/, /195[_]?000/, /255[_]?000/];

const copyRoots = [join(root, "src"), join(root, "worker", "src"), join(root, "README.md"), join(root, "docs")];
const priceRoots = [join(root, "src"), join(root, "worker"), join(root, "README.md"), join(root, "docs"), join(root, "site")];
const hits = [];

function scan(starts, patterns, label) {
  for (const start of starts) {
    const list = statSync(start).isDirectory() ? files(start) : [start];
    for (const path of list) {
      const text = readFileSync(path, "utf8").split(notice).join("");
      for (const pattern of patterns) {
        const match = text.match(pattern);
        if (match) hits.push(`${path}: ${label} ${match[0]}`);
      }
    }
  }
}

scan(copyRoots, banned, "banned wording");
scan(priceRoots, oldBundlePrices, "old bundle price");

if (hits.length) {
  console.error("Banned sales wording in user-facing copy:");
  for (const hit of hits) console.error(hit);
  process.exit(1);
}
console.log("Copy lint passed.");
