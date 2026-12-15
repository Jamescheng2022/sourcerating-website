// Retention cleanup: deletes jobs (record + stored files) past their
// 90-day deleteAfter date. Enforces the retention stated in the Studio
// privacy page. Production schedule: run daily (see docs/studio/OPERATIONS.md).
import { readdir, readFile, rm } from "node:fs/promises";
import path from "node:path";

const dataDir = process.env.STUDIO_DATA_DIR || path.join(process.cwd(), "data", "studio-jobs");
const now = new Date();
const deleted = [];
let files;
try {
  files = await readdir(dataDir);
} catch {
  console.log(JSON.stringify({ deleted: [], note: "no data dir" }));
  process.exit(0);
}
for (const file of files.filter((f) => /^job-[a-zA-Z0-9-]+\.json$/.test(f))) {
  try {
    const job = JSON.parse(await readFile(path.join(dataDir, file), "utf8"));
    if (job.deleteAfter && new Date(job.deleteAfter) <= now) {
      await rm(path.join(dataDir, file), { force: true });
      await rm(path.join(dataDir, "files", String(job.id).replace(/[^a-zA-Z0-9-]/g, "")), { recursive: true, force: true });
      deleted.push(job.id);
    }
  } catch { /* skip unreadable entries */ }
}
console.log(JSON.stringify({ at: now.toISOString(), deleted, count: deleted.length }));
