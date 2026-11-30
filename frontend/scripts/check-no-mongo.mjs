import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const banned = ["mongo" + "ose", "mongo" + "db"];

function collect(dir, found) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".git" || entry.name === ".next") {
      continue;
    }
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      collect(path, found);
      continue;
    }
    if (entry.name === "package.json" || entry.name === "package-lock.json") {
      found.push(path);
    }
  }
}

const files = [];
collect(root, files);
const failures = [];

for (const file of files) {
  const text = readFileSync(file, "utf8");
  if (file.endsWith("package.json")) {
    const pkg = JSON.parse(text);
    const names = Object.keys({
      ...pkg.dependencies,
      ...pkg.devDependencies,
      ...pkg.optionalDependencies,
      ...pkg.peerDependencies,
    });
    for (const name of names) {
      if (banned.some((word) => name.toLowerCase().includes(word))) {
        failures.push(`${file} depends on ${name}`);
      }
    }
    continue;
  }
  for (const word of banned) {
    if (text.includes(word)) {
      failures.push(`${file} still lists ${word}`);
    }
  }
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log(`No banned database packages in ${files.length} package files.`);
