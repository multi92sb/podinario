# Booking system

**Status:** live on staging (request-to-book, no online payments)
**API:** `https://d1haypedkb7pws.cloudfront.net/api` (same origin as the site)
**Admin:** `https://d1haypedkb7pws.cloudfront.net/admin/`
**Created:** 12 Nov 2026

The booking flow is deliberately request-to-book: a guest asks for dates, the
owner confirms in the admin panel, and only then are the nights blocked. Pending
requests do not block dates. Approval uses a DynamoDB transaction, so two
overlapping confirmations cannot both succeed.

---

## Resources

| Resource | Value |
|---|---|
| DynamoDB table | `PodinarioBooking-stage` (eu-west-1), PITR enabled |
| GSI | `BookingsByCreated` |
| Stack | `podinario-booking-stage` |
| HTTP API | `ukc133qimh` |
| API origin | `ukc133qimh.execute-api.eu-west-1.amazonaws.com` |
| Lambda `api` | `podinario-booking-stage-api` |
| Lambda `authorizer` | `podinario-booking-stage-authorizer` |
| CloudFront behaviour | `/api/*` → API Gateway, caching disabled |
| SES sender | `noreply@podinario.rs` (domain `podinario.rs` verified, DKIM OK) |

The CloudFront behaviour forwards cookies and all headers except `Host`, so the
admin session cookie works on the same domain and no CORS setup is needed in the
browser. The production distribution will need the same `/api/*` behaviour when
it is created; the frontend always calls `/api` relative to the current host.

## Data model

Single table, `PK`/`SK`:

| Entity | PK | SK | Notes |
|---|---|---|---|
| Booking | `BOOKING#<id>` | `META` | status, dates, guest, total |
| Booking index | same item | `GSI1PK=BOOKINGS`, `GSI1SK=CREATED#<iso>#<id>` | inbox listing |
| Night | `UNIT#<unitId>` | `NIGHT#<YYYY-MM-DD>` | `kind=BOOKING\|CLOSURE`, `refId`, `summary` |
| Closure | `UNIT#<unitId>` | `CLOSURE#<start>#<id>` | owner block with note |
| Admin | `ADMIN#<email>` | `PROFILE` | bcrypt password hash |
| Rate limit | `RATE#<key>` | `WINDOW#<iso>` | TTL, fixed window |
| Audit | `AUDIT` | `EVENT#<iso>#<random>` | 2-year TTL |

A booking occupies every night from check-in up to, but not including, check-out.
Closures are stored as one range item plus one night item per date, so
availability is always a single query on `UNIT#<id>`.

## Statuses

`PENDING → CONFIRMED → CANCELLED`; `PENDING → DECLINED`.

Pending requests can be approved or declined. A confirmed booking can be cancelled
and frees its dates. There is no automatic expiration of pending requests yet.

## API

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/health` | – | smoke test |
| GET | `/api/availability?unit=ap4&from=&to=` | – | blocked dates + unit facts |
| GET | `/api/availability/all?from=&to=&guests=` | – | home search across all units |
| POST | `/api/booking-requests` | – | create a PENDING request |
| GET | `/api/ical/{unitId}/{file}` | token in URL | read-only ICS feed for OTA calendars |
| POST | `/api/admin/login` | – | sets HttpOnly session cookie |
| POST | `/api/admin/logout` | cookie | clears cookie |
| GET | `/api/admin/session` | cookie | current admin email |
| GET | `/api/admin/bookings?status=` | cookie | inbox |
| GET | `/api/admin/bookings/{id}` | cookie | one booking |
| POST | `/api/admin/bookings/{id}/approve` | cookie | transactional confirm + block nights |
| POST | `/api/admin/bookings/{id}/decline` | cookie | decline with optional note |
| POST | `/api/admin/bookings/{id}/cancel` | cookie | cancel + free nights |
| GET | `/api/admin/units/{unitId}/calendar?from=&to=` | cookie | nights + closures |
| GET | `/api/admin/units/{unitId}/closures` | cookie | closure list |
| GET | `/api/admin/units/{unitId}/ical` | cookie | tokenised export URL |
| POST | `/api/admin/ota/sync` | cookie | run Booking.com import now |
| POST | `/api/admin/units/{unitId}/closures` | cookie | close a date range |
| DELETE | `/api/admin/units/{unitId}/closures/{id}` | cookie | reopen dates |

Public availability returns only dates, never guest names. The admin calendar
returns the guest name or closure note as `summary`.

## Security

- Admin password is bcrypt-hashed (cost 12) in DynamoDB.
- Session is a 12-hour JWT in an `HttpOnly`, `Secure`, `SameSite=Lax` cookie.
- API Gateway request authorizer is attached to every admin route except login,
  logout and the session probe. Without a valid cookie those routes return 401
  before Lambda runs.
- Mutation routes also check the `Origin` header against the allowlist.
- Login is rate-limited to 8 attempts per 15 minutes per IP; requests to
  `/api/booking-requests` to 10 per hour per IP.
- Booking requests validate dates, unit capacity, email, phone, consent and a
  hidden honeypot field.
- DynamoDB PITR is enabled. Lambda logs are kept for 30 days.

## Emails

SES sends HTML + plain text:

- owner notification with guest contact, message and an admin link;
- guest "request received" (explicitly says dates are not confirmed yet);
- guest "confirmed" after approval;
- guest "declined" with optional note;
- guest "cancelled".

Emails are best-effort: a send failure is logged but does not roll back a booking.
Guest emails use `noreply@podinario.rs` as the sender (matching NailsAv) but set
`Reply-To` to `OWNER_EMAIL`, so a guest who replies reaches the owner instead of a
dead mailbox. Owner notifications use the guest address as `Reply-To`.
Check `/aws/lambda/podinario-booking-stage-api` for `email_send_failed`.

The account has a default SES configuration set (`my-first-configuration-set`);
the Lambda role needs permission on both the domain identity and that
configuration set.

## Deploy

```bash
cd backend
cp .env.example .env      # fill in JWT_SECRET, emails, table name
npm install
npm test
npm run typecheck
npx serverless deploy --stage stage
```

Production will use `.env` values for `podinario.rs` and a separate
`PodinarioBooking-prod` table. The stack is independent from NailsAv.

Set or reset the admin password after the table exists:

```bash
cd backend
npm run admin:set-password -- milos92mijajlovic@gmail.com '<new-password>'
```

The generated staging password is in `backend/.admin-credentials.txt`, which is
gitignored. Change it before production and keep it in a password manager.

## Local development

```bash
# terminal 1
cd backend && npm run dev     # serverless-offline on :4000

# terminal 2
npm run dev                   # Astro on :4321, /api proxied to :4000
```

`serverless-offline` still talks to the real DynamoDB table unless a local
DynamoDB endpoint is configured, so treat it as a staging tool.

## Verified on staging

1. `GET /api/health` → 200.
2. Created a request for AP4 (3 nights) → `PENDING`, total 150 €.
3. Owner login via CloudFront → cookie set, session valid.
4. Approve → nights blocked; public availability returned the three dates.
5. Cancel → dates free again.
6. Closure for AP5 → written to the calendar; delete → dates free.
7. Browser flow: selected 10–13 May 2027 on AP4, submitted the form, got
   `POD-57J6RM`, approved it in `/admin/`, saw the three booked nights in the
   admin calendar, created and deleted a closure, then cancelled the test booking.
8. Security: `/api/admin/bookings`, `/api/admin/units/ap4/calendar` and
   `POST /api/admin/units/ap4/closures` return 401 without the session cookie;
   the same requests succeed with it. `GET /api/admin/session` returns
   `{ "email": null }` when signed out.
9. Emails: earlier sends failed with SES `AccessDenied` on the configuration set;
   after adding the IAM resource, `email_sent` logs show MessageIds for both the
   guest and the owner.

## iCal export

Each unit has a read-only feed at:

```text
https://<site>/api/ical/<unitId>/<token>.ics
```

The token is an HMAC of the unit id with `ICAL_SECRET`; rotating the secret
invalidates every existing feed. The admin calendar shows the URL and a copy
button. The feed contains confirmed bookings and owner closures as all-day
events (`SUMMARY:Zauzeto` / `Zatvoreno`), never guest names. Cache it for five
minutes.

Paste the URL into Booking.com or Airbnb as an import calendar.

## iCal import from Booking.com

Each unit has a Booking.com export URL stored in the Lambda environment
(`BOOKING_ICAL_AP1`, `AP2`, `AP4`, `AP5`, `STUDIO`). The URLs are secrets: they
live in `backend/.env` and `backend/.ota-ical-urls.json`, both gitignored.

A scheduled Lambda (`syncOta`) runs **every 30 minutes** and mirrors each feed
into DynamoDB:

- every event becomes one `NIGHT` item with `kind=OTA`;
- the sync replaces only OTA nights, so site bookings and owner closures are
  never overwritten; deletes carry a `kind = OTA` condition, so a site booking
  created mid-sync is never removed;
- the event ref is derived from `CLOSED/RESERVED` + start + end, because Booking
  regenerates iCal `UID`s on every export; a UID-based ref rewrote every night
  on every run;
- OTA nights older than the 30-day lookback are pruned (paged query, so long
  histories are fully covered), so the table does not grow forever;
- a feed that is not a valid VCALENDAR (an HTML maintenance page served with
  200, a truncated body) or that parses to zero events is treated as a failure
  and changes nothing, because an empty result would otherwise wipe every block
  and publish unavailable dates; set `OTA_ALLOW_EMPTY_FEED=true` only if the
  whole calendar is genuinely opened on Booking;
- if Booking blocks a date that already has a site booking/closure, the date is
  reported as a conflict and the site record wins;
- removed Booking events free the dates on the next run;
- the admin calendar shows OTA nights in gold with `Booking.com` as the summary.

The owner can run it immediately with **Sinhronizuj Booking.com** in the admin
calendar. `OTA_SYNC_ENABLED=false` turns the import off.

Current Booking window (confirmed by the owner): the units are open only in the
2027 summer/autumn window; everything else is intentionally closed in Booking and
therefore also closed on the site.

The reverse direction is configured too: each Booking.com connection named
`Podinario.rs` imports the unit's tokenised site feed, so confirmed direct
bookings and owner closures block the same dates on Booking.com. The URLs
point at `https://podinario.rs/api/ical/<unit>/<token>.ics` (moved there at the
27 Nov 2026 cutover; `ICAL_SECRET` is unchanged, so the tokens are the same as
on staging).

## Not built yet

- iCal import from Booking.com is live and runs every 30 minutes; export is also
  live.
- Owner-editable prices, seasons, min stay, fees and email templates.
- Automatic expiry of stale pending requests.
- eVisitor / tourist tax workflow.
- Backend deploy from GitHub Actions; staging deploys are currently manual.
