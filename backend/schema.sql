CREATE TABLE IF NOT EXISTS payment_attempts (
  id BIGSERIAL PRIMARY KEY,
  payment_reference TEXT NOT NULL UNIQUE,
  customer_email TEXT NOT NULL,
  amount_kobo BIGINT NOT NULL CHECK (amount_kobo > 0),
  currency TEXT NOT NULL DEFAULT 'NGN',
  provider TEXT NOT NULL DEFAULT 'monnify_sandbox',
  provider_transaction_reference TEXT,
  checkout_url TEXT,
  status TEXT NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('PENDING','PAID','FAILED','EXPIRED')),
  amount_paid_kobo BIGINT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS payment_attempts_status_created_idx
  ON payment_attempts(status, created_at DESC);


-- Free demonstration data only. Never use these tables as a production wallet or paid-entry ledger.
CREATE TABLE IF NOT EXISTS demo_players (
  id UUID PRIMARY KEY,
  display_name VARCHAR(24) NOT NULL,
  referral_code VARCHAR(20) NOT NULL UNIQUE,
  referred_by UUID REFERENCES demo_players(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS demo_players_referred_by_idx ON demo_players(referred_by);

CREATE TABLE IF NOT EXISTS demo_entries (
  id BIGSERIAL PRIMARY KEY,
  player_id UUID NOT NULL REFERENCES demo_players(id) ON DELETE CASCADE,
  ticket_code VARCHAR(24) NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS demo_entries_player_created_idx ON demo_entries(player_id, created_at DESC);

CREATE TABLE IF NOT EXISTS demo_draw_history (
  id BIGSERIAL PRIMARY KEY,
  public_draw_id VARCHAR(40) NOT NULL UNIQUE,
  published_at TIMESTAMPTZ NOT NULL,
  result_summary TEXT NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT FALSE
);
