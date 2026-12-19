import { promises as fs } from "node:fs";
import path from "node:path";
import type { StudioJob } from "./core";

// Local dry-run storage adapter. Production must replace this with the
// private R2 bucket + D1 (or equivalent) adapter documented in
// docs/studio/README.md; the job JSON shape is storage-agnostic.
//
// Fail-closed policy (explicit opt-in + durable backend) lives in
// ./availability so the sitemap, Footer and route handlers can share it
// without pulling node:fs into their module graph.
export { studioEnabled, studioStorageMode, studioStorageIsDurable } from "./availability";

function dataDir(): string {
  return process.env.STUDIO_DATA_DIR || path.join(process.cwd(), "data", "studio-jobs");
}

function jobPath(jobId: string): string {
  const safe = jobId.replace(/[^a-zA-Z0-9-]/g, "");
  return path.join(dataDir(), `${safe}.json`);
}

export async function saveJob(job: StudioJob): Promise<void> {
  await fs.mkdir(/* turbopackIgnore: true */ dataDir(), { recursive: true });
  await fs.writeFile(/* turbopackIgnore: true */ jobPath(job.id), JSON.stringify(job, null, 2), "utf8");
}

export async function loadJob(jobId: string): Promise<StudioJob | null> {
  try {
    const raw = await fs.readFile(/* turbopackIgnore: true */ jobPath(jobId), "utf8");
    return JSON.parse(raw) as StudioJob;
  } catch {
    return null;
  }
}

export async function listJobs(): Promise<StudioJob[]> {
  try {
    const files = await fs.readdir(/* turbopackIgnore: true */ dataDir());
    const jobs: StudioJob[] = [];
    for (const file of files.filter((f) => /^job-[a-zA-Z0-9-]+\.json$/.test(f)).sort()) {
      try {
        const parsed = JSON.parse(await fs.readFile(path.join(/* turbopackIgnore: true */ dataDir(), file), "utf8")) as StudioJob;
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
    await fs.unlink(/* turbopackIgnore: true */ jobPath(jobId));
  } catch {
    return false;
  }
  try {
    await fs.rm(/* turbopackIgnore: true */ path.join(dataDir(), "files", jobId.replace(/[^a-zA-Z0-9-]/g, "")), { recursive: true, force: true });
  } catch { /* files cleanup best-effort */ }
  return true;
}

export function safeFileName(name: string): string {
  const base = name.replace(/^.*[\\/]/, "").replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
  return base.length > 0 ? base : "file";
}

function jobFilesDir(jobId: string): string {
  return path.join(dataDir(), "files", jobId.replace(/[^a-zA-Z0-9-]/g, ""));
}

// Local adapter: private filesystem storage (production: private R2 bucket
// behind the same interface; never a public bucket).
export async function saveJobFile(jobId: string, name: string, bytes: Uint8Array): Promise<string> {
  const dir = jobFilesDir(jobId);
  await fs.mkdir(/* turbopackIgnore: true */ dir, { recursive: true });
  const safe = safeFileName(name);
  await fs.writeFile(/* turbopackIgnore: true */ path.join(dir, safe), bytes);
  return safe;
}

export async function readJobFile(jobId: string, name: string): Promise<Uint8Array | null> {
  try {
    return new Uint8Array(await fs.readFile(/* turbopackIgnore: true */ path.join(jobFilesDir(jobId), safeFileName(name))));
  } catch {
    return null;
  }
}

export async function listJobFiles(jobId: string): Promise<string[]> {
  try {
    return (await fs.readdir(/* turbopackIgnore: true */ jobFilesDir(jobId))).sort();
  } catch {
    return [];
  }
}

export async function findJobByMessageId(messageId: string): Promise<StudioJob | null> {
  const jobs = await listJobs();
  return jobs.find((j) => j.messageId === messageId) ?? null;
}

export async function appendOutboxLog(entry: unknown): Promise<void> {
  await fs.mkdir(/* turbopackIgnore: true */ dataDir(), { recursive: true });
  await fs.appendFile(/* turbopackIgnore: true */ path.join(dataDir(), "outbox-log.jsonl"), JSON.stringify(entry) + "\n", "utf8");
}
