# Client Acquisition Engine

Open `/engine` for the guest and owner demos. The existing dashboard and website widget remain available at their original routes.

## Environment

Apply `neon/engine.sql` to the Client Acquisition Engine Neon project. Configure the variables below for an isolated preview or production deployment. Store credentials in server-side environment variables.

| Variable | Purpose |
| --- | --- |
| ENGINE_DATABASE_URL | Neon Postgres connection for the Engine tables |
| ENGINE_SESSION_SECRET | Random secret of at least 32 characters |
| ENGINE_PUBLIC_URL | HTTPS origin for published QR links and emails |
| ENGINE_S3_ENDPOINT | Neon Object Storage endpoint for the campaign-images bucket |
| ENGINE_S3_ACCESS_KEY | Branch credential ID with storage:read scope |
| ENGINE_S3_SECRET_KEY | Secret for that storage credential |
| ENGINE_RESEND_API_KEY | Resend sending credential |
| ENGINE_MAIL_FROM | Verified Resend sender |
| ENGINE_CRON_SECRET | Bearer secret for the daily delivery endpoint |

Provision a business through the included script. Share its owner URL and generated password privately. The owner can set up 12 staff and offer slots and share expiring employee edit links. The published employee page links are stable for NFC cards.

```sh
node --env-file=.env.local scripts/engine-provision.mjs juniper-kitchen "Juniper Kitchen" restaurant
```

Use a scheduler to call `GET /engine/daily` with `Authorization: Bearer <ENGINE_CRON_SECRET>`. It sends current standings during active contests and works through batches of up to 25 unsent, opted-in recipients per weekly VIP offer per business. Successful sends are tracked. Configure a verified sender and test with approved recipients before live delivery. The listed $197 monthly price is display copy. Provisioning is manual until billing is connected.

Use the private Neon image bucket through the built-in read-only artwork route. The website widget and owner preview share the same offer selection. Holiday follows the existing seasonal calendar, Evergreen has morning (midnight to noon), afternoon (noon to 5 p.m.), and evening (5 p.m. to midnight) offers in the business time zone, and Community Appreciation follows its weekly calendar.

## VIP email and SMS

Apply `neon/vip-messaging.sql` to existing Engine databases before deploying this version. Open the VIP Offer page for the cashier signup URL, branding uploads, and message previews. Hand the tablet to the guest to enter their contact information and select their own email and SMS permissions.

SMS delivery uses a Twilio Messaging Service. Configure `ENGINE_TWILIO_ACCOUNT_SID`, `ENGINE_TWILIO_AUTH_TOKEN`, and `ENGINE_TWILIO_MESSAGING_SERVICE_SID` with an approved sending setup and STOP handling enabled. Email uses the existing Resend configuration. The daily endpoint can run both channels independently and limits each to 25 VIP recipients per business per run. An SMS submission with an ambiguous provider response remains claimed to prevent an accidental duplicate. Inspect the delivery table before retrying such submissions.

Apply `neon/vip-birthdays.sql` after the VIP messaging migration on existing databases. VIP signup collects only the optional birthday month and day. Save a Birthday offer on the VIP Weekly Offers page to enable automatic delivery on the member's birthday in the business timezone. February 29 birthdays are observed on February 28 in non-leap years. The scheduler should run regularly throughout the day so all eligible birthday recipients are reached within the per-run batch limits.

## Paid Vouchers

The owner opens Paid Vouchers from VIP Weekly Offers. Apply `neon/paid-vouchers.sql` after the earlier Engine migrations. The merchant's public shop is at `/engine/<business>/vouchers/shop`. Link to it from the merchant's website. Owners manage offers and scanner access under `/engine/<business>/vouchers/manage`.

Onboard the merchant to the platform's Stripe Connect account and verify payment capability. The platform operator records the merchant's connected account ID and agreed commission (basis points) in `engine_voucher_accounts` for the matching Engine business slug. Use a test account and test keys before enabling live purchases.

- `ENGINE_VOUCHER_STRIPE_KEY`: platform Stripe secret key.
- `ENGINE_VOUCHER_WEBHOOK_SECRET`: signing secret for a connected-account event endpoint at `/engine/voucher-webhook`. Subscribe to checkout.session.completed, checkout.session.async_payment_succeeded, charge.refunded and charge.dispute.created.
- `ENGINE_VOUCHER_PLATFORM_WEBHOOK_SECRET`: signing secret for a platform event endpoint at the same URL subscribed to application_fee.refunded.
- `ENGINE_PUBLIC_URL`: HTTPS origin used for Stripe redirects and voucher links.
- `ENGINE_RESEND_API_KEY` and `ENGINE_MAIL_FROM`: transactional voucher email.

Cashiers use their employee login and a scanner password set by the owner. The scanner requires camera permission and HTTPS on deployed sites. Manual entry is also available. Stripe confirmations issue vouchers. Scanning checks the voucher, and confirming redeems it once. Return vouchers are available from the original voucher page and emailed when mail delivery is configured. Process refunds from Stripe. Refunded, partially refunded, and disputed vouchers are blocked from further redemption.

Apply `neon/voucher-presentation.sql` after the paid-voucher migration when upgrading an existing database. The voucher editor lets owners select a gallery image and enter the regular price. The public shop shows the selected image and the difference between the regular price and the voucher price when there is a discount. Existing vouchers can be edited to add both fields.
