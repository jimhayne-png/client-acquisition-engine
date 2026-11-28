ALTER TABLE engine_business
  ADD COLUMN IF NOT EXISTS widget_theme text NOT NULL DEFAULT 'white'
  CHECK (widget_theme IN ('white', 'black'));
