# Canonical Promotional Engine
## Client Acquisition Engine

---

# Core Philosophy

The Client Acquisition Engine is not traditional marketing software.

The platform is designed to provide:

- Professionally Managed Promotional Visibility
- Automated Customer Acquisition Support
- Website Activity & Freshness
- Synchronized Promotional Messaging
- Community-Focused Business Engagement

The platform should feel like:

"Our marketing is professionally managed automatically."

NOT:

"We are manually managing marketing tools."

---

# Core Platform Identity

The platform operates through synchronized promotional streams.

These streams work together to create:

- Seasonal relevance
- Daily conversion opportunities
- Community engagement
- Consistent website activity
- Paid acquisition synchronization

The platform is fundamentally:

Automated Synchronized Promotional Visibility Infrastructure

---

# Core Website Promotion Streams

## 1. Holiday Promotion Stream

Purpose:
- Seasonal freshness
- Website activity
- Holiday relevance
- Ongoing promotional visibility

Rotation Schedule:
- Changes every 2 weeks

Examples:
- Summer Special
- Memorial Weekend Event
- Holiday Gift Event
- Fall Appreciation Special
- Valentine’s Event
- End Of Year Promotion

Widget Placement:
- Left slot by default

---

## 2. Smart Evergreen Promotion Stream

Purpose:
- Daily conversion optimization
- Slow-hour filling
- Intelligent promotional rotation
- Time-aware offers

Rotation Schedule:
- Changes based on business timezone and time of day

Examples:
- Early Bird Special
- Midday Offer
- Evening Promotion
- Gift Certificate Focus
- Featured Daily Offer

Widget Placement:
- Center slot by default

This stream acts as:

The Intelligent Conversion Engine

---

# Smart Evergreen Time Logic

## Morning
Business Open → 11:30 AM

Preferred Promotions:
- Early Bird Special
- Morning Offer
- Before Lunch Special

---

## Midday
11:30 AM → 3:00 PM

Preferred Promotions:
- Midday Special
- Featured Offer
- Slow Hour Promotion

---

## Evening
3:00 PM → Business Close

Preferred Promotions:
- Evening Promotion
- Gift Certificate Promotion
- End Of Day Special

---

# Future Smart Logic Possibilities

Future expansion may include:

- Weather-triggered offers
- Occupancy-triggered offers
- Inventory-based offers
- Staff availability logic
- AI optimization
- Dynamic A/B testing

---

# 3. Appreciation Promotion Stream

Purpose:
- Community connection
- Local audience engagement
- Emotional trust building
- Community visibility

Rotation Schedule:
- Changes weekly

Examples:
- Teacher Appreciation Week
- Nurse Appreciation
- First Responder Appreciation
- Military Appreciation
- Parent Appreciation
- Healthcare Worker Appreciation
- Small Business Appreciation

Widget Placement:
- Right slot by default

---

# Default Widget Layout

Canonical Layout:

| Holiday | Smart Evergreen | Appreciation |

The Smart Evergreen stream remains the center priority slot because it is the primary conversion engine.

---

# Widget System Philosophy

Widgets should feel:

- Premium
- Integrated
- Professional
- Active
- Helpful

Widgets should NOT feel:

- Spammy
- Ad-heavy
- Cheap
- Aggressive

The website should feel:

"This business is active and professionally promoted."

---

# Widget Layout Variations

## Layout A — Default 3 Column
Primary desktop layout.

| Holiday | Smart Evergreen | Appreciation |

---

## Layout B — Vertical Stack
Mobile and narrow-width layout.

Holiday
Evergreen
Appreciation

---

## Layout C — Featured Evergreen
Center-focused conversion layout.

| Holiday | LARGE Evergreen | Appreciation |

---

## Layout D — Carousel
Auto-rotating layout for smaller website areas.

---

# Theme Control System

Businesses can customize:

- Background color
- Card color
- Accent color
- Text color
- Button style
- Border radius
- Light/Dark mode

The platform controls the promotional logic.

Businesses control visual branding.

---

# Paid Acquisition Streams

Paid acquisition operates as a synchronized secondary layer.

---

## 1. Birthday Acquisition Stream

Purpose:
- New customer acquisition

Status:
- Always active

Example:
- New Client Birthday Special
- 50% Off Birthday Offer

Channels:
- Facebook
- Instagram
- Google
- Future TikTok support

---

## 2. Holiday Acquisition Stream

Purpose:
- Paid holiday lead generation

Important:
This stream synchronizes with the Holiday Website Promotion Stream.

This creates synchronized messaging across:
- Website
- Facebook ads
- Landing pages
- Email campaigns
- Social graphics

---

## 3. Appreciation Acquisition Stream

Purpose:
- Paid community-targeted acquisition

Important:
This stream synchronizes with the Appreciation Website Promotion Stream.

---

# Synchronization Philosophy

The platform must maintain synchronized promotional visibility across:

- Website widgets
- Facebook campaigns
- Landing pages
- Social graphics
- Email campaigns

This creates:

- Professional consistency
- Omnichannel visibility
- Stronger brand perception
- Increased customer trust

---

# Business Owner Experience

Business owners should primarily:

- Enable streams
- Choose layouts
- Select color themes
- Enable optional upgrades

Business owners should NOT feel responsible for:
- Designing campaigns
- Managing schedules
- Building promotions
- Marketing planning

The platform provides:

Professionally Managed Promotional Visibility

---

# Canonical Database Architecture

## promotion_streams

Purpose:
Core engine definitions.

Fields:
- id
- stream_type
- name
- rotation_logic
- timezone_aware
- active
- display_priority

---

## promotion_entries

Purpose:
Individual rotating promotions.

Fields:
- id
- stream_id
- title
- subtitle
- cta_text
- start_date
- end_date
- active_days
- active_time_start
- active_time_end
- timezone_aware
- business_types
- image_theme
- display_priority
- acquisition_sync_enabled

---

## promotion_schedules

Purpose:
Controls timing and rotation behavior.

Fields:
- id
- stream_id
- schedule_type
- start_time
- end_time
- timezone
- recurring
- rotation_order

---

## widget_layouts

Purpose:
Controls widget rendering.

Fields:
- id
- layout_type
- columns
- featured_slot
- stacked_mobile
- spacing
- theme_mode

---

## business_widget_settings

Purpose:
Business-specific appearance settings.

Fields:
- id
- business_id
- layout_id
- background_color
- accent_color
- text_color
- button_style
- dark_mode
- enabled_streams

---

## acquisition_streams

Purpose:
Paid promotional systems.

Fields:
- id
- linked_stream_id
- platform
- campaign_name
- audience_type
- budget
- landing_page
- active

---

# Long-Term Expansion Support

Architecture should support:

- Multi-location businesses
- White label systems
- Franchise models
- AI optimization
- Occupancy logic
- Weather logic
- Dynamic personalization
- Automated optimization
- Industry-specific promotional layers

---

# Core Platform Positioning

The Client Acquisition Engine is NOT:

- Generic marketing software
- A social media scheduler
- A simple promotion tool
- A generic CRM

The Client Acquisition Engine IS:

A synchronized promotional visibility engine designed to keep businesses active, visible, seasonal, community-focused, and consistently generating customer opportunities.