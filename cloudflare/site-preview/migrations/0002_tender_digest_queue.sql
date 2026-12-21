-- Local/staging first. Never apply to production without its migration gate.
CREATE TABLE IF NOT EXISTS tender_digest_buckets (
  week TEXT NOT NULL,
  bucket_key TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  PRIMARY KEY (week, bucket_key)
);
