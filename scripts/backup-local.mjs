import { existsSync, mkdirSync, statSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { spawnSync } from "node:child_process";

const BACKUP_DIR = resolve("backups");
const DB_BINDING = "DB";

function getTimestamp() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
}

const customPath = process.argv[2];
const outputPath = customPath
  ? resolve(customPath)
  : resolve(BACKUP_DIR, `local-db-${getTimestamp()}.sql`);

const outputDir = dirname(outputPath);
if (!existsSync(outputDir)) {
  mkdirSync(outputDir, { recursive: true });
}

console.log(`Exporting local D1 database (${DB_BINDING}) to: ${outputPath}`);

const wranglerBin = resolve("node_modules", "wrangler", "bin", "wrangler.js");

const result = spawnSync(
  process.execPath,
  [wranglerBin, "d1", "export", DB_BINDING, "--local", "--output", outputPath],
  {
    stdio: "inherit",
  }
);

if (result.status !== 0) {
  console.error("Backup failed.");
  process.exit(result.status ?? 1);
}

const sizeKB = (statSync(outputPath).size / 1024).toFixed(2);
console.log(`Backup completed successfully (${sizeKB} KB): ${outputPath}`);
