-- Only the Worker should access these tables. No public write endpoints.
CREATE TABLE IF NOT EXISTS accounts (
  uid TEXT PRIMARY KEY NOT NULL,
  free_edits_remaining INTEGER NOT NULL DEFAULT 1 CHECK(free_edits_remaining BETWEEN 0 AND 1),
  plan TEXT NOT NULL DEFAULT 'free' CHECK(plan IN ('free','basic','pro')),
  premium_expires_at INTEGER,
  basic_edits_remaining INTEGER NOT NULL DEFAULT 0 CHECK(basic_edits_remaining BETWEEN 0 AND 10),
  basic_4k_remaining INTEGER NOT NULL DEFAULT 0 CHECK(basic_4k_remaining BETWEEN 0 AND 5),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS payment_events (
  payment_id TEXT PRIMARY KEY,
  uid TEXT NOT NULL,
  plan TEXT NOT NULL CHECK(plan IN ('basic','pro')),
  verified_at INTEGER NOT NULL,
  FOREIGN KEY (uid) REFERENCES accounts(uid)
);
-- Future: editing reservations and payment verification MUST be completed before selling plans.
