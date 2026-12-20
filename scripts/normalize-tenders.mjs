#!/usr/bin/env node
// Offline adapter boundary: read a JSON array from stdin and emit normalized
// records. Fetching, crawling and persistent publication are intentionally separate.
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { tenderDedupPreimage, validateTenderMeta } from "../src/lib/tenders.ts";

export function normalizeTenders(input) {
  if (!Array.isArray(input)) throw new Error("input must be a JSON array");
  const hashes = new Set();
  const ids = new Set();
  return input.map((record, index) => {
    try {
      // Validate all fields before deriving the digest, using a placeholder.
      const tender = validateTenderMeta({ ...record, dedup_hash: "0".repeat(64) });
      const hash = createHash("sha256").update(tenderDedupPreimage(tender), "utf8").digest("hex");
      if (record.dedup_hash && record.dedup_hash.toLowerCase() !== hash) throw new Error("dedup_hash mismatch");
      if (hashes.has(hash) || ids.has(tender.tender_id)) throw new Error("duplicate tender");
      hashes.add(hash);
      ids.add(tender.tender_id);
      return { ...tender, dedup_hash: hash };
    } catch (error) {
      throw new Error(`record ${index + 1}: ${error.message}`);
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    let data = "";
    for await (const chunk of process.stdin) data += chunk;
    process.stdout.write(JSON.stringify(normalizeTenders(JSON.parse(data)), null, 2) + "\n");
  } catch (error) {
    console.error(`normalize-tenders: ${error.message}`);
    process.exitCode = 1;
  }
}
