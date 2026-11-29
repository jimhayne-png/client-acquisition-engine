ALTER TABLE engine_business
  ADD COLUMN IF NOT EXISTS access_mode text NOT NULL DEFAULT 'ongoing'
    CHECK (access_mode IN ('ongoing', 'manual', 'paused')),
  ADD COLUMN IF NOT EXISTS access_until timestamptz,
  ADD COLUMN IF NOT EXISTS access_version integer NOT NULL DEFAULT 0;
