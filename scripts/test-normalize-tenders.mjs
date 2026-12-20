import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeTenders } from "./normalize-tenders.mjs";

const record = { tender_id: "TEST-001", source: "Example", title: "Crane", buyer: "Port", country: "Thailand", category: "Equipment", publish_date: "2026-01-01", deadline: "2026-02-01", status: "open", source_url: "https://example.org/notice" };
test("normalization is deterministic and detects altered or duplicate records", () => {
  const [result] = normalizeTenders([record]);
  assert.match(result.dedup_hash, /^[a-f0-9]{64}$/);
  assert.deepEqual(normalizeTenders([result]), [result]);
  assert.throws(() => normalizeTenders([{ ...result, buyer: "Other" }]), /mismatch/);
  assert.throws(() => normalizeTenders([record, record]), /duplicate/);
  assert.throws(() => normalizeTenders([{ ...record, deadline: "2026-02-30" }]), /calendar date/);
});
