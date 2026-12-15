"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/studio/api-base";

export function AdminActions({ jobId, adminKey }: { jobId: string; adminKey: string }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string>("");

  async function act(action: string) {
    setBusy(true);
    setMessage("");
    const res = await apiFetch("/api/studio/admin/action", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-studio-admin-key": adminKey },
      body: JSON.stringify({ jobId, action }),
    }).catch(() => null);
    const body = await res?.json().catch(() => null);
    setBusy(false);
    setMessage(res?.ok && body?.ok ? `Done — status ${body.status}, revision ${body.revision}${body.applied ? "" : " (no change, already applied)"}` : (body?.error || "Action failed."));
    if (res?.ok) window.setTimeout(() => window.location.reload(), 900);
  }

  const btn: React.CSSProperties = { fontWeight: 700, fontSize: 13, padding: "9px 14px", borderRadius: 99, border: "1px solid #14202b", background: "#fff", cursor: "pointer", minHeight: 44 };
  const primary: React.CSSProperties = { ...btn, background: "#14553f", color: "#fff", borderColor: "#14553f" };
  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <button type="button" disabled={busy} onClick={() => act("approve")} style={primary}>Approve for delivery</button>
        <button type="button" disabled={busy} onClick={() => act("regenerate")} style={btn}>Regenerate (new revision)</button>
        <button type="button" disabled={busy} onClick={() => act("deliver")} style={primary}>Send preview link</button>
        <button type="button" disabled={busy} onClick={() => act("retry-email")} style={btn}>Retry email</button>
        <button type="button" disabled={busy} onClick={() => act("revoke-preview")} style={btn}>Revoke preview links</button>
        <button type="button" disabled={busy} onClick={() => act("reject")} style={btn}>Reject</button>
      </div>
      {message ? <p role="status" style={{ marginTop: 8, fontSize: 13, fontWeight: 600 }}>{message}</p> : null}
    </div>
  );
}
