# Supabase Schema Plan
## Client Acquisition Engine

---

# Core Tables

## businesses
Stores client business accounts.

## promotion_streams
Defines the core required streams:
- Holiday
- Smart Evergreen
- Appreciation
- Birthday Acquisition
- Holiday Acquisition
- Appreciation Acquisition

## promotion_entries
Stores individual promotions.

## promotion_schedules
Stores fixed, floating, and time-based scheduling rules.

## appreciation_categories
Stores the 13 approved appreciation categories.

## appreciation_rotation_weeks
Stores the 52-week appreciation rotation.

## business_offer_settings
Stores business-selected offer modifiers.

## business_widget_settings
Stores widget theme/layout configuration.

## acquisition_streams
Stores paid acquisition upgrade settings.

## audit_logs
Tracks admin/business changes.

---

# Required Business Rule

Every business must keep all three website streams active:

| Stream | Required |
|---|---|
| Holiday | Yes |
| Smart Evergreen | Yes |
| Appreciation | Yes |

Businesses may adjust offer modifiers, but may not disable core streams.

---

# Approved Offer Modifiers

| Offer Key | Display |
|---|---|
| no_discount | No Discount |
| percent_10 | 10% Off |
| percent_15 | 15% Off |
| percent_20 | 20% Off |
| percent_25 | 25% Off |
| dollars_5 | $5 Off |
| dollars_10 | $10 Off |
| dollars_15 | $15 Off |
| dollars_20 | $20 Off |
| bring_friend_20 | Bring a Friend — Each Get 20% Off |

---

# Approved Appreciation Categories

| Key | Display | Verification |
|---|---|---|
| teacher | Teacher Appreciation | School ID |
| nurse | Nurse Appreciation | Medical ID / Work Badge |
| healthcare_worker | Healthcare Worker Appreciation | Employer ID / Badge |
| military | Military Appreciation | Military ID |
| veteran | Veteran Appreciation | Veteran ID |
| caregiver | Caregiver Appreciation | Employer Verification |
| church_staff | Church Staff Appreciation | Church ID / Church Email / Staff Verification |
| police | Police Appreciation | Badge / Department ID |
| firefighter | Firefighter Appreciation | Department ID |
| emt_paramedic | EMT / Paramedic Appreciation | Employer Badge |
| school_staff | School Staff Appreciation | School ID |
| childcare_worker | Childcare Worker Appreciation | Employer Verification |
| social_worker | Social Worker Appreciation | Employer ID |

---

# Appreciation Rotation Rule

There are 13 categories.

Each appears 4 times per year.

```text
13 categories × 4 rotations = 52 weeks