-- Durable outbox retry metadata (Round 12).
-- next_attempt_at gates the bounded retry scan (exponential backoff);
-- last_error keeps the most recent provider failure for the dashboard.
ALTER TABLE outbox ADD COLUMN next_attempt_at TEXT;
ALTER TABLE outbox ADD COLUMN last_error TEXT;
CREATE INDEX IF NOT EXISTS idx_outbox_due ON outbox(status, next_attempt_at);
