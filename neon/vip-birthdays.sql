ALTER TABLE engine_vip ADD COLUMN IF NOT EXISTS birthday date;
CREATE TABLE IF NOT EXISTS engine_vip_birthday_offer (
 business text PRIMARY KEY REFERENCES engine_business(slug),
 title text NOT NULL, detail text NOT NULL, image text NOT NULL DEFAULT '', preset text NOT NULL DEFAULT ''
);
ALTER TABLE engine_vip_delivery ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'weekly';
ALTER TABLE engine_vip_sms_delivery ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'weekly';
ALTER TABLE engine_vip_delivery DROP CONSTRAINT IF EXISTS engine_vip_delivery_pkey, ADD PRIMARY KEY (business,email,week,kind);
ALTER TABLE engine_vip_sms_delivery DROP CONSTRAINT IF EXISTS engine_vip_sms_delivery_pkey, ADD PRIMARY KEY (business,phone,week,kind);
