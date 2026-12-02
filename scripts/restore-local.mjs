import { existsSync, readdirSync, rmSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const BACKUP_DIR = resolve("backups");
const D1_STATE_DIR = resolve(".wrangler", "state", "v3", "d1");
const DB_BINDING = "DB";

function getLatestBackup() {
  if (!existsSync(BACKUP_DIR)) {
    return null;
  }

  const files = readdirSync(BACKUP_DIR)
    .filter((file) => file.endsWith(".sql"))
    .map((file) => {
      const fullPath = resolve(BACKUP_DIR, file);
      return { fullPath, mtimeMs: statSync(fullPath).mtimeMs };
    })
    .sort((a, b) => b.mtimeMs - a.mtimeMs);

  return files[0]?.fullPath ?? null;
}

const argPath = process.argv[2];
const backupPath = argPath ? resolve(argPath) : getLatestBackup();

if (!backupPath || !existsSync(backupPath)) {
  console.error(
    argPath
      ? `Backup file not found: ${backupPath}`
      : `No .sql backup files found in ${BACKUP_DIR}. Run "pnpm db:backup:local" first.`
  );
  process.exit(1);
}

if (statSync(backupPath).size === 0) {
  console.error(`Backup file is empty: ${backupPath}`);
  process.exit(1);
}

console.log(`Restoring local D1 database (${DB_BINDING}) from: ${backupPath}`);

// Reset local D1 state so CREATE TABLE & INSERT statements in the dump apply cleanly
if (existsSync(D1_STATE_DIR)) {
  try {
    rmSync(D1_STATE_DIR, { recursive: true, force: true });
    console.log("Cleared existing local D1 state.");
  } catch (err) {
    console.error(
      "Failed to clear .wrangler/state/v3/d1. Please stop the dev server (pnpm dev) and try again."
    );
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
}

const wranglerBin = resolve("node_modules", "wrangler", "bin", "wrangler.js");

const result = spawnSync(
  process.execPath,
  [wranglerBin, "d1", "execute", DB_BINDING, "--local", "--file", backupPath],
  {
    stdio: "inherit",
  }
);

if (result.status !== 0) {
  console.error("Restore failed.");
  process.exit(result.status ?? 1);
}

console.log("Restore completed successfully.");
