ALTER TABLE engine_voucher_offers ADD COLUMN IF NOT EXISTS regular_price integer CHECK (regular_price IS NULL OR regular_price >= price);
ALTER TABLE engine_voucher_offers ADD COLUMN IF NOT EXISTS image_key text NOT NULL DEFAULT '';
