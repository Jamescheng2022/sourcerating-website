# Tender ingestion boundary

RSS, API and browser-based adapters must first map notices to a JSON array using
the fields in `TenderMeta` (`src/lib/tenders.ts`). They must provide the source
URL and original dates, and must not invent missing fields. Adapters do not run
as part of this command; source permission, access and scheduling are separate.

Run `node scripts/normalize-tenders.mjs < notices.json > normalized.json` with
Node 24. The command validates each record, derives its SHA-256 `dedup_hash`
from the shared preimage, rejects a conflicting supplied hash and rejects
duplicate IDs or hashes within the batch. A failure writes no JSON output.
The output is a staging artifact, not a database write or publication. A caller
must also deduplicate against existing stored records before importing it.

Current static site exports freeze SEO metadata and sitemap at build time. A
deadline crossing alone cannot update those files on an already deployed site;
an authorized rebuild or a dynamic serving design is required for that guarantee.
