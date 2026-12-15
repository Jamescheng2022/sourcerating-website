"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/studio/api-base";

export interface PreviewActionLabels {
  approve: string;
  revisionBtn: string;
  noteLabel: string;
  approveDone: string;
  revisionDone: string;
  fail: string;
}

const DEFAULT_LABELS: PreviewActionLabels = {
  approve: "Approve this preview",
  revisionBtn: "Request a revision",
  noteLabel: "Revision note (optional)",
  approveDone: "Thank you — approval recorded for this revision.",
  revisionDone: "Revision requested. We will prepare an updated preview.",
  fail: "Could not record your response. Please reply by email instead.",
};

export function PreviewActions({ token, labels = DEFAULT_LABELS }: { token: string; labels?: PreviewActionLabels }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string>("");

  async function act(action: "approve" | "request-revision") {
    setBusy(true);
    setMessage("");
    const res = await apiFetch("/api/studio/preview-action", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, action, note }),
    }).catch(() => null);
    const body = await res?.json().catch(() => null);
    setBusy(false);
    if (res?.ok && body?.ok) {
      setMessage(action === "approve" ? labels.approveDone : labels.revisionDone);
    } else {
      setMessage(labels.fail);
    }
  }

  return (
    <div style={{ marginTop: 18 }}>
      <label htmlFor="preview-note" style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>{labels.noteLabel}</label>
      <textarea
        id="preview-note"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        rows={3}
        maxLength={1000}
        style={{ width: "100%", border: "1px solid #d4d9d4", borderRadius: 8, padding: "10px 12px", fontSize: 14 }}
      />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 12 }}>
        <button type="button" disabled={busy} onClick={() => act("approve")} style={{ background: "#14553f", color: "#fff", fontWeight: 800, padding: "12px 20px", borderRadius: 99, border: 0, cursor: "pointer", minHeight: 48 }}>
          {labels.approve}
        </button>
        <button type="button" disabled={busy} onClick={() => act("request-revision")} style={{ background: "#fff", color: "#14202b", fontWeight: 800, padding: "12px 20px", borderRadius: 99, border: "2px solid #14202b", cursor: "pointer", minHeight: 48 }}>
          {labels.revisionBtn}
        </button>
      </div>
      {message ? <p role="status" style={{ marginTop: 12, fontWeight: 600 }}>{message}</p> : null}
    </div>
  );
}
