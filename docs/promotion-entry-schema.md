# Promotion Entry Schema
## Client Acquisition Engine

---

# Purpose

This document defines the canonical data structure for every promotion used by the Client Acquisition Engine.

A promotion entry is not just a piece of copy.

It controls:

- Stream placement
- Scheduling
- Widget rendering
- Priority
- Floating holiday behavior
- Paid acquisition synchronization
- Business type targeting
- Theme selection
- Future automation

---

# Core Promotion Entry Object

```json
{
  "id": "promo_mothers_day",
  "stream_type": "holiday",
  "title": "Mother’s Day Promotion",
  "short_title": "Mother’s Day",
  "description": "A seasonal promotion designed around Mother’s Day gifting and appreciation.",
  "start_rule": {
    "type": "fixed_date",
    "month": 5,
    "day": 8
  },
  "end_rule": {
    "type": "fixed_date",
    "month": 5,
    "day": 21
  },
  "priority": 90,
  "timezone_aware": false,
  "movable": false,
  "widget_slot": "left",
  "acquisition_sync_enabled": true,
  "theme_key": "mothers_day",
  "status": "active"
}