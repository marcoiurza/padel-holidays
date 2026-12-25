import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const termsPath = join(root, "src", "pages", "legal", "terms.astro");
const liveHtmlPath = join(root, "src", "data", "live-html.ts");
const legalCitation = "the Package Travel and Linked Travel Arrangements Regulations 2018";

const banned = [
  new RegExp("\\b" + ["pack", "age"].join("") + "s?\\b", "i"),
  /all[-\s]?inclusive/i,
  /all in one price/i,
  /\ball-in\b/i,
  /combined deal/i,
  /holiday package/i,
  /hotel included/i,
  /stay included/i,
  /transfer included/i,
  /breakfast included/i,
  /book your stay with us/i
];

const tourismHosts = new Set([
  "infomallorca.net",
  "visitmarbella.com",
  "visitvalencia.com",
  "visitalgarve.pt",
  "in-lombardia.it",
  "webtenerife.co.uk",
  "webtenerife.com"
]);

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
      let text = readFileSync(path, "utf8");
      if (path === termsPath || path === liveHtmlPath) {
        const uses = text.split(legalCitation).length - 1;
        if (path === termsPath && uses > 1) hits.push(`${path}: formal regulations name used ${uses} times`);
        if (path === liveHtmlPath && uses > 1) hits.push(`${path}: formal regulations name used ${uses} times`);
        text = text.split(legalCitation).join("");
      }
      for (const pattern of patterns) {
        const match = text.match(pattern);
        if (match) hits.push(`${path}: ${label} ${match[0]}`);
      }
    }
  }
}

scan(copyRoots, banned, "banned wording");
scan(priceRoots, oldBundlePrices, "old bundle price");

for (const path of files(join(root, "src"))) {
  if (!path.includes("where-to-stay") && !path.endsWith(`${join("src", "data", "places.ts")}`)) continue;
  const text = readFileSync(path, "utf8");
  const urls = text.match(/https?:\/\/[^"'\\\s)]+/g) ?? [];
  for (const url of urls) {
    const host = new URL(url).hostname.replace(/^www\./, "");
    if (!tourismHosts.has(host)) hits.push(`${path}: where-to-stay link not on the tourism allow-list ${url}`);
  }
}

if (hits.length) {
  console.error("Banned sales wording in user-facing copy:");
  for (const hit of hits) console.error(hit);
  process.exit(1);
}
console.log("Copy lint passed.");
