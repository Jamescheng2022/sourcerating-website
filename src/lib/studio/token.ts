import { createHmac, timingSafeEqual } from "node:crypto";

// Unguessable, expiring, per-job preview tokens.
// Format: base64url(jobId + "." + expiresAtMs) + "." + base64url(HMAC-SHA256)
// The secret comes from STUDIO_PREVIEW_SECRET. Callers must never fall back
// to a guessable secret in production (see preview page).

function b64url(input: string): string {
  return Buffer.from(input, "utf8").toString("base64url");
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createPreviewToken(jobId: string, secret: string, expiresAtMs: number, revision = 1): string {
  const payload = b64url(`${jobId}.${expiresAtMs}.${revision}`);
  return `${payload}.${sign(payload, secret)}`;
}

export interface VerifiedToken {
  jobId: string;
  expiresAtMs: number;
  revision?: number;
}

export function verifyPreviewTokenNow(token: string, secret: string): VerifiedToken | null {
  return verifyPreviewToken(token, secret, Date.now());
}

export function verifyPreviewToken(token: string, secret: string, nowMs: number): VerifiedToken | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, signature] = parts;
  const expected = sign(payload, secret);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  let decoded: string;
  try {
    decoded = Buffer.from(payload, "base64url").toString("utf8");
  } catch {
    return null;
  }
  const segs = decoded.split(".");
  if (segs.length === 3) {
    const [jobId, expStr, revStr] = segs;
    const expiresAtMs = Number(expStr);
    const revision = Number(revStr);
    if (!Number.isFinite(expiresAtMs) || !Number.isFinite(revision) || nowMs >= expiresAtMs) return null;
    return { jobId, expiresAtMs, revision };
  }
  const dot = decoded.lastIndexOf(".");
  if (dot <= 0) return null;
  const jobId = decoded.slice(0, dot);
  const expiresAtMs = Number(decoded.slice(dot + 1));
  if (!Number.isFinite(expiresAtMs) || nowMs >= expiresAtMs) return null;
  return { jobId, expiresAtMs };
}
