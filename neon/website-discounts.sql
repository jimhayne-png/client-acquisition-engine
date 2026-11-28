ALTER TABLE engine_business
  ADD COLUMN IF NOT EXISTS holiday_discount smallint CHECK (holiday_discount IN (5, 10, 15, 20, 25)),
  ADD COLUMN IF NOT EXISTS evergreen_discount smallint CHECK (evergreen_discount IN (5, 10, 15, 20, 25)),
  ADD COLUMN IF NOT EXISTS appreciation_discount smallint CHECK (appreciation_discount IN (5, 10, 15, 20, 25));
