#!/usr/bin/env node
/**
 * Build the static GitHub Pages demo into `out/`.
 *
 * The /api/brief route handler cannot be part of a static export, so this
 * script moves `src/app/api` aside for the duration of the build and
 * restores it afterwards (even when the build fails). In the static build
 * the UI generates briefs in the browser instead — see
 * src/lib/brief-client.ts for the tradeoff notes.
 */
import { spawnSync } from "node:child_process";
import { existsSync, renameSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const apiDir = path.join(root, "src", "app", "api");
const parkedDir = path.join(root, "src", "app-api-parked");

// Recover from an interrupted earlier run before doing anything else.
if (!existsSync(apiDir) && existsSync(parkedDir)) {
  renameSync(parkedDir, apiDir);
}

let parked = false;
try {
  if (existsSync(apiDir)) {
    renameSync(apiDir, parkedDir);
    parked = true;
  }
  const result = spawnSync("npx", ["next", "build"], {
    cwd: root,
    stdio: "inherit",
    env: {
      ...process.env,
      STATIC_EXPORT: "1",
      NEXT_PUBLIC_STATIC_EXPORT: "1",
    },
  });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  if (parked && existsSync(parkedDir)) {
    renameSync(parkedDir, apiDir);
  }
}
