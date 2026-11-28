ALTER TABLE engine_business ADD COLUMN IF NOT EXISTS vip_logo text NOT NULL DEFAULT '';
ALTER TABLE engine_vip_offer ADD COLUMN IF NOT EXISTS image text NOT NULL DEFAULT '';
ALTER TABLE engine_vip_offer ADD COLUMN IF NOT EXISTS preset text NOT NULL DEFAULT '';
ALTER TABLE engine_vip ADD COLUMN IF NOT EXISTS sms_opt_in boolean NOT NULL DEFAULT false;
ALTER TABLE engine_vip ADD COLUMN IF NOT EXISTS sms_consented_at timestamptz;
CREATE TABLE IF NOT EXISTS engine_vip_sms_delivery (
 business text REFERENCES engine_business(slug), phone text, week date,
 claimed_at timestamptz NOT NULL DEFAULT now(), accepted_at timestamptz,
 PRIMARY KEY(business,phone,week)
);
