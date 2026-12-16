-- Durable outbox claim ownership (Round 13).
-- A claim writes a random token; finish/saveJob only apply while the token
-- still matches, so a crashed or slow isolate cannot overwrite the result of
-- the writer that recovered its expired claim.
ALTER TABLE outbox ADD COLUMN claim_token TEXT;
CREATE INDEX IF NOT EXISTS idx_outbox_claim ON outbox(status, updated_at);
