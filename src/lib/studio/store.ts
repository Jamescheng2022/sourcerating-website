import { promises as fs } from "node:fs";
import path from "node:path";
import type { StudioJob } from "./core";

// Local dry-run storage adapter. Production must replace this with the
// private R2 bucket + D1 (or equivalent) adapter documented in
// docs/studio/README.md; the job JSON shape is storage-agnostic.

export function studioStorageMode(): string {
  return process.env.STUDIO_STORAGE_MODE || "local-dry-run";
}

export function studioEnabled(): boolean {
  return process.env.STUDIO_ENABLED !== "false";
}

function dataDir(): string {
  return process.env.STUDIO_DATA_DIR || path.join(process.cwd(), "data", "studio-jobs");
}

function jobPath(jobId: string): string {
  const safe = jobId.replace(/[^a-zA-Z0-9-]/g, "");
  return path.join(dataDir(), `${safe}.json`);
}

export async function saveJob(job: StudioJob): Promise<void> {
  await fs.mkdir(dataDir(), { recursive: true });
  await fs.writeFile(jobPath(job.id), JSON.stringify(job, null, 2), "utf8");
}

export async function loadJob(jobId: string): Promise<StudioJob | null> {
  try {
    const raw = await fs.readFile(jobPath(jobId), "utf8");
    return JSON.parse(raw) as StudioJob;
  } catch {
    return null;
  }
}

export async function listJobs(): Promise<StudioJob[]> {
  try {
    const files = await fs.readdir(dataDir());
    const jobs: StudioJob[] = [];
    for (const file of files.filter((f) => /^job-[a-zA-Z0-9-]+\.json$/.test(f)).sort()) {
      try {
        const parsed = JSON.parse(await fs.readFile(path.join(dataDir(), file), "utf8")) as StudioJob;
        if (parsed && typeof parsed === "object" && parsed.renderModel && parsed.id) jobs.push(parsed);
      } catch {
        // Skip corrupt entries; the dashboard surfaces only readable jobs.
      }
    }
    return jobs.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch {
    return [];
  }
}

export async function deleteJob(jobId: string): Promise<boolean> {
  try {
    await fs.unlink(jobPath(jobId));
    return true;
  } catch {
    return false;
  }
}
