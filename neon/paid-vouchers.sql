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
