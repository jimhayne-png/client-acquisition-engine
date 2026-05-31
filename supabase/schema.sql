-- Client Acquisition Engine
-- Initial Supabase Schema

create extension if not exists "uuid-ossp";

-- Businesses
create table if not exists businesses (
  id uuid primary key default uuid_generate_v4(),
  business_name text not null,
  owner_name text,
  email text,
  phone text,
  website_url text,
  timezone text not null default 'America/Los_Angeles',
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Promotion Streams
create table if not exists promotion_streams (
  id uuid primary key default uuid_generate_v4(),
  stream_key text not null unique,
  stream_name text not null,
  stream_type text not null,
  required boolean not null default true,
  widget_slot text not null,
  rotation_logic text not null,
  timezone_aware boolean not null default false,
  display_priority integer not null default 100,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Promotion Entries
create table if not exists promotion_entries (
  id uuid primary key default uuid_generate_v4(),
  stream_key text not null references promotion_streams(stream_key),
  promotion_key text not null unique,
  title text not null,
  short_title text,
  description text,
  theme_key text,
  priority integer not null default 80,
  movable boolean not null default false,
  acquisition_sync_enabled boolean not null default false,
  status text not null default 'active',
  created_at timestamptz not null default now()
);

-- Promotion Schedules
create table if not exists promotion_schedules (
  id uuid primary key default uuid_generate_v4(),
  promotion_key text not null references promotion_entries(promotion_key),
  schedule_type text not null,
  fixed_start_month integer,
  fixed_start_day integer,
  fixed_end_month integer,
  fixed_end_day integer,
  floating_holiday text,
  floating_rule text,
  start_time time,
  end_time time,
  timezone_source text,
  notes text,
  created_at timestamptz not null default now()
);

-- Appreciation Categories
create table if not exists appreciation_categories (
  id uuid primary key default uuid_generate_v4(),
  category_key text not null unique,
  display_name text not null,
  verification_method text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Appreciation Rotation Weeks
create table if not exists appreciation_rotation_weeks (
  id uuid primary key default uuid_generate_v4(),
  week_number integer not null check (week_number between 1 and 52),
  category_key text not null references appreciation_categories(category_key),
  notes text,
  created_at timestamptz not null default now(),
  unique (week_number)
);

-- Business Offer Settings
create table if not exists business_offer_settings (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid not null references businesses(id) on delete cascade,
  stream_key text not null references promotion_streams(stream_key),
  offer_key text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, stream_key)
);

-- Business Widget Settings
create table if not exists business_widget_settings (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid not null references businesses(id) on delete cascade,
  layout_key text not null default 'standard_three_column',
  background_color text not null default '#09090B',
  card_color text not null default '#18181B',
  accent_color text not null default '#D4AF37',
  text_color text not null default '#FAFAFA',
  button_color text not null default '#D4AF37',
  border_radius text not null default '24px',
  dark_mode boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id)
);

-- Acquisition Streams
create table if not exists acquisition_streams (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid references businesses(id) on delete cascade,
  stream_key text not null,
  acquisition_type text not null,
  platform text,
  enabled boolean not null default false,
  default_budget numeric(10,2),
  notes text,
  created_at timestamptz not null default now()
);

-- Audit Logs
create table if not exists audit_logs (
  id uuid primary key default uuid_generate_v4(),
  business_id uuid references businesses(id) on delete set null,
  actor_type text not null default 'system',
  action text not null,
  details jsonb,
  created_at timestamptz not null default now()
);

-- Seed Promotion Streams
insert into promotion_streams (
  stream_key,
  stream_name,
  stream_type,
  required,
  widget_slot,
  rotation_logic,
  timezone_aware,
  display_priority
)
values
  ('holiday', 'Holiday Promotion Stream', 'website', true, 'left', 'seasonal_dynamic', false, 100),
  ('evergreen', 'Smart Evergreen Promotion Stream', 'website', true, 'center', 'time_of_day', true, 100),
  ('appreciation', 'Appreciation Promotion Stream', 'website', true, 'right', 'weekly_rotation', false, 100),
  ('birthday_acquisition', 'Birthday Acquisition Stream', 'paid', false, 'hidden', 'always_on', true, 80),
  ('holiday_acquisition', 'Holiday Acquisition Stream', 'paid', false, 'hidden', 'synced_to_holiday', true, 80),
  ('appreciation_acquisition', 'Appreciation Acquisition Stream', 'paid', false, 'hidden', 'synced_to_appreciation', true, 80)
on conflict (stream_key) do nothing;

-- Seed Appreciation Categories
insert into appreciation_categories (
  category_key,
  display_name,
  verification_method
)
values
  ('teacher', 'Teacher Appreciation', 'School ID'),
  ('nurse', 'Nurse Appreciation', 'Medical ID / Work Badge'),
  ('healthcare_worker', 'Healthcare Worker Appreciation', 'Employer ID / Badge'),
  ('military', 'Military Appreciation', 'Military ID'),
  ('veteran', 'Veteran Appreciation', 'Veteran ID'),
  ('caregiver', 'Caregiver Appreciation', 'Employer Verification'),
  ('church_staff', 'Church Staff Appreciation', 'Church ID / Church Email / Staff Verification'),
  ('police', 'Police Appreciation', 'Badge / Department ID'),
  ('firefighter', 'Firefighter Appreciation', 'Department ID'),
  ('emt_paramedic', 'EMT / Paramedic Appreciation', 'Employer Badge'),
  ('school_staff', 'School Staff Appreciation', 'School ID'),
  ('childcare_worker', 'Childcare Worker Appreciation', 'Employer Verification'),
  ('social_worker', 'Social Worker Appreciation', 'Employer ID')
on conflict (category_key) do nothing;

-- Seed Appreciation 52-Week Rotation
insert into appreciation_rotation_weeks (week_number, category_key)
values
  (1, 'healthcare_worker'),
  (2, 'police'),
  (3, 'firefighter'),
  (4, 'emt_paramedic'),
  (5, 'nurse'),
  (6, 'veteran'),
  (7, 'teacher'),
  (8, 'military'),
  (9, 'school_staff'),
  (10, 'childcare_worker'),
  (11, 'social_worker'),
  (12, 'caregiver'),
  (13, 'church_staff'),
  (14, 'healthcare_worker'),
  (15, 'police'),
  (16, 'firefighter'),
  (17, 'emt_paramedic'),
  (18, 'nurse'),
  (19, 'veteran'),
  (20, 'teacher'),
  (21, 'military'),
  (22, 'school_staff'),
  (23, 'childcare_worker'),
  (24, 'social_worker'),
  (25, 'caregiver'),
  (26, 'church_staff'),
  (27, 'healthcare_worker'),
  (28, 'police'),
  (29, 'firefighter'),
  (30, 'emt_paramedic'),
  (31, 'nurse'),
  (32, 'veteran'),
  (33, 'teacher'),
  (34, 'military'),
  (35, 'school_staff'),
  (36, 'childcare_worker'),
  (37, 'social_worker'),
  (38, 'caregiver'),
  (39, 'church_staff'),
  (40, 'healthcare_worker'),
  (41, 'police'),
  (42, 'firefighter'),
  (43, 'emt_paramedic'),
  (44, 'nurse'),
  (45, 'veteran'),
  (46, 'teacher'),
  (47, 'military'),
  (48, 'school_staff'),
  (49, 'childcare_worker'),
  (50, 'social_worker'),
  (51, 'caregiver'),
  (52, 'church_staff')
on conflict (week_number) do nothing;