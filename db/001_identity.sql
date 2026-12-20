CREATE TABLE IF NOT EXISTS shop_applications (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  applicant_id text UNIQUE NOT NULL,
  shop_name text NOT NULL CHECK (char_length(shop_name) BETWEEN 2 AND 120),
  shop_location text NOT NULL CHECK (char_length(shop_location) BETWEEN 8 AND 500),
  contact_phone text NOT NULL CHECK (char_length(contact_phone) BETWEEN 10 AND 20),
  contact_email text NOT NULL CHECK (char_length(contact_email) BETWEEN 3 AND 254),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','suspended')),
  reason text CHECK (char_length(reason) <= 500),
  submitted_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz,
  reviewed_by text,
  CONSTRAINT rejection_requires_reason CHECK (status NOT IN ('rejected','suspended') OR nullif(btrim(reason), '') IS NOT NULL)
);
CREATE TABLE IF NOT EXISTS verification_documents (
  application_id bigint NOT NULL REFERENCES shop_applications(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('owner','gst')),
  content bytea NOT NULL CHECK (octet_length(content) BETWEEN 1 AND 786432),
  PRIMARY KEY(application_id, kind)
);
CREATE TABLE IF NOT EXISTS shop_review_log (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  application_id bigint NOT NULL REFERENCES shop_applications(id),
  actor_id text NOT NULL,
  old_status text NOT NULL,
  new_status text NOT NULL,
  reason text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS shop_review_queue ON shop_applications (status, submitted_at DESC);
