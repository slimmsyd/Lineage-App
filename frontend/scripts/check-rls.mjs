import { readFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const frontend = join(dirname(fileURLToPath(import.meta.url)), "..");
const schema = readFileSync(join(frontend, "prisma", "schema.prisma"), "utf8");
const models = [...schema.matchAll(/^model\s+(\w+)/gm)].map((match) => match[1]);
const migrations = join(frontend, "prisma", "migrations");
const sql = readdirSync(migrations)
  .map((dir) => join(migrations, dir, "migration.sql"))
  .filter((file) => existsSync(file))
  .map((file) => readFileSync(file, "utf8"))
  .join("\n");

const statements = sql
  .split("\n")
  .filter((line) => !line.trim().startsWith("--"))
  .join("\n");

if (/FORCE\s+ROW\s+LEVEL\s+SECURITY/i.test(statements)) {
  console.error("A migration forces row-level security. Prisma uses the table owner and must not be forced under it.");
  process.exit(1);
}

const missing = models.filter((model) => {
  const enabled = new RegExp(
    `ALTER TABLE\\s+(?:public\\.)?"${model}"\\s+ENABLE ROW LEVEL SECURITY`,
    "i"
  );
  return !enabled.test(statements);
});

if (missing.length > 0) {
  console.error(`Missing ENABLE ROW LEVEL SECURITY for: ${missing.join(", ")}`);
  process.exit(1);
}

console.log(`Row-level security is enabled for ${models.length} models.`);
