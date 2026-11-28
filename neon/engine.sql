CREATE TABLE IF NOT EXISTS engine_business (
 slug text PRIMARY KEY, name text NOT NULL, industry text NOT NULL,
 timezone text NOT NULL DEFAULT 'America/Los_Angeles', password_hash text NOT NULL,
 google_url text NOT NULL DEFAULT '', yelp_url text NOT NULL DEFAULT '',
 meal_signup boolean NOT NULL DEFAULT false, meal_feedback boolean NOT NULL DEFAULT false
);
CREATE TABLE IF NOT EXISTS engine_staff (
 business text REFERENCES engine_business(slug), slug text, name text NOT NULL,
 email text NOT NULL, phone text NOT NULL DEFAULT '', bio text NOT NULL DEFAULT '', photo text NOT NULL DEFAULT '',
 request text NOT NULL DEFAULT '', slot int NOT NULL CHECK(slot BETWEEN 1 AND 12),
 active boolean NOT NULL DEFAULT true, PRIMARY KEY(business,slug), UNIQUE(business,slot)
);
CREATE TABLE IF NOT EXISTS engine_offers (
 business text REFERENCES engine_business(slug), slot int CHECK(slot BETWEEN 1 AND 12),
 title text NOT NULL, detail text NOT NULL, url text NOT NULL DEFAULT '', artwork text NOT NULL DEFAULT '',
 PRIMARY KEY(business,slot)
);
CREATE TABLE IF NOT EXISTS engine_vip_offer (
 business text REFERENCES engine_business(slug), week date, title text NOT NULL, detail text NOT NULL,
 PRIMARY KEY(business,week)
);
CREATE TABLE IF NOT EXISTS engine_contest (
 business text REFERENCES engine_business(slug), starts date, ends date NOT NULL,
 prizes text NOT NULL, cadence text NOT NULL, CHECK(ends>starts), PRIMARY KEY(business,starts)
);
CREATE TABLE IF NOT EXISTS engine_hours (
 business text, employee text, week date, hours numeric(6,2) CHECK(hours BETWEEN 0 AND 168),
 FOREIGN KEY(business,employee) REFERENCES engine_staff(business,slug), PRIMARY KEY(business,employee,week)
);
CREATE TABLE IF NOT EXISTS engine_vip (
 business text REFERENCES engine_business(slug), email text, employee text,
 name text NOT NULL, phone text NOT NULL, email_opt_in boolean NOT NULL, meal_pledged boolean NOT NULL DEFAULT false,
 created timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(business,email)
);
CREATE TABLE IF NOT EXISTS engine_feedback (
 business text REFERENCES engine_business(slug), visit uuid, employee text,
 body text NOT NULL, meal_pledged boolean NOT NULL DEFAULT false, created timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(business,visit)
);
CREATE TABLE IF NOT EXISTS engine_daily (
 business text, employee text, day date, delivered timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(business,employee,day)
);
CREATE TABLE IF NOT EXISTS engine_vip_delivery (
 business text, email text, week date, delivered timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(business,email,week)
);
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
ALTER TABLE engine_vip ADD COLUMN IF NOT EXISTS birthday date;
CREATE TABLE IF NOT EXISTS engine_vip_birthday_offer (
 business text PRIMARY KEY REFERENCES engine_business(slug),
 title text NOT NULL, detail text NOT NULL, image text NOT NULL DEFAULT '', preset text NOT NULL DEFAULT ''
);
ALTER TABLE engine_vip_delivery ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'weekly';
ALTER TABLE engine_vip_sms_delivery ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'weekly';
ALTER TABLE engine_vip_delivery DROP CONSTRAINT IF EXISTS engine_vip_delivery_pkey, ADD PRIMARY KEY (business,email,week,kind);
ALTER TABLE engine_vip_sms_delivery DROP CONSTRAINT IF EXISTS engine_vip_sms_delivery_pkey, ADD PRIMARY KEY (business,phone,week,kind);
CREATE TABLE IF NOT EXISTS engine_voucher_accounts (
 business text PRIMARY KEY REFERENCES engine_business(slug),
 stripe_account text UNIQUE NOT NULL CHECK (stripe_account ~ '^acct_[a-zA-Z0-9]+$'),
 commission_bps integer NOT NULL CHECK (commission_bps BETWEEN 0 AND 9999)
);
CREATE TABLE IF NOT EXISTS engine_voucher_offers (
 id uuid PRIMARY KEY,
 business text NOT NULL REFERENCES engine_business(slug),
 title text NOT NULL,
 terms text NOT NULL,
 price integer NOT NULL CHECK (price >= 50),
 return_title text NOT NULL DEFAULT '',
 return_terms text NOT NULL DEFAULT '',
 active boolean NOT NULL DEFAULT true,
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(business,id)
);
CREATE TABLE IF NOT EXISTS engine_vouchers (
 id uuid PRIMARY KEY,
 business text NOT NULL REFERENCES engine_business(slug),
 offer uuid NOT NULL,
 code text NOT NULL UNIQUE,
 title text NOT NULL,
 terms text NOT NULL,
 price integer NOT NULL,
 commission integer NOT NULL,
 stripe_account text,
 stripe_session text UNIQUE,
 stripe_payment text UNIQUE,
 customer_email text,
 state text NOT NULL CHECK (state IN ('pending','ready','redeemed','refunded','partially_refunded','disputed')),
 refunded_amount integer NOT NULL DEFAULT 0,
 refunded_commission integer NOT NULL DEFAULT 0,
 parent uuid UNIQUE REFERENCES engine_vouchers(id),
 return_title text NOT NULL DEFAULT '',
 return_terms text NOT NULL DEFAULT '',
 paid_at timestamptz,
 redeemed_at timestamptz,
 redeemed_by text,
 created_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY (business,offer) REFERENCES engine_voucher_offers(business,id)
);
CREATE TABLE IF NOT EXISTS engine_voucher_staff (
 business text NOT NULL,
 employee text NOT NULL,
 access_hash text NOT NULL,
 PRIMARY KEY(business,employee),
 FOREIGN KEY(business,employee) REFERENCES engine_staff(business,slug)
);
CREATE INDEX IF NOT EXISTS engine_vouchers_by_business ON engine_vouchers(business,created_at DESC);
ALTER TABLE engine_voucher_offers ADD COLUMN IF NOT EXISTS regular_price integer CHECK (regular_price IS NULL OR regular_price >= price);
ALTER TABLE engine_voucher_offers ADD COLUMN IF NOT EXISTS image_key text NOT NULL DEFAULT '';
ALTER TABLE engine_business
  ADD COLUMN IF NOT EXISTS holiday_discount smallint CHECK (holiday_discount IN (5, 10, 15, 20, 25)),
  ADD COLUMN IF NOT EXISTS evergreen_discount smallint CHECK (evergreen_discount IN (5, 10, 15, 20, 25)),
  ADD COLUMN IF NOT EXISTS appreciation_discount smallint CHECK (appreciation_discount IN (5, 10, 15, 20, 25));
ALTER TABLE engine_business
  ADD COLUMN IF NOT EXISTS widget_theme text NOT NULL DEFAULT 'white'
  CHECK (widget_theme IN ('white', 'black'));
