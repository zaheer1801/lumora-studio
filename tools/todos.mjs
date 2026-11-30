/**
 * Lists every `TODO(zaheer)` left in the project.
 *
 *   npm run todo
 *
 * Dependency-free so it works straight after `npm install`.
 */
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const SKIP = new Set(["node_modules", ".next", "out", ".git", "screenshots"]);
// Only the real marker counts — "TODO" followed by a colon — and this file,
// which necessarily contains the pattern, is skipped.
const MARKER = /TODO\(zaheer\):/;
const SELF = path.resolve(import.meta.dirname, "todos.mjs");
const EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".css", ".md", ".toml"]);

async function* files(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* files(full);
    else if (EXTENSIONS.has(path.extname(entry.name))) yield full;
  }
}

let count = 0;
for await (const file of files(ROOT)) {
  if (file === SELF) continue;
  const lines = (await readFile(file, "utf8")).split(/\r?\n/);
  lines.forEach((line, i) => {
    if (!MARKER.test(line)) return;
    if (count === 0) console.log("Still to confirm:\n");
    count += 1;
    const rel = path.relative(ROOT, file).replace(/\\/g, "/");
    console.log(`  ${rel}:${i + 1}`);
    console.log(`      ${line.trim().replace(/^[/*\s]*/, "")}\n`);
  });
}

console.log(count === 0 ? "Nothing left to confirm." : `${count} item(s).`);
