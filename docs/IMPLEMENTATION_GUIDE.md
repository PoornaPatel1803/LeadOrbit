# LeadOrbit Implementation Guide

## MVP Configuration

Copy `apps/api/.env.example` to `apps/api/.env`.

Required local settings:

```env
JWT_ACCESS_SECRET=replace_with_a_long_random_access_secret
JWT_REFRESH_SECRET=replace_with_a_long_random_refresh_secret
DB_HOST=localhost
DB_PORT=3306
DB_NAME=leadorbit
DB_USER=root
DB_PASSWORD=
REDIS_ENABLED=false
REDIS_URL=redis://localhost:6379
```

Google Maps and business discovery settings:

```env
MAPS_PROVIDER=google
GOOGLE_MAPS_API_KEY=
VITE_GOOGLE_MAPS_BROWSER_KEY=
```

Enable Google Geocoding API, Places API, and Maps JavaScript API in Google Cloud. Use a server-restricted key for `GOOGLE_MAPS_API_KEY` and a browser-restricted key for `VITE_GOOGLE_MAPS_BROWSER_KEY`.

Local uploads:

```env
UPLOADS_DIR=uploads
```

Optional free/freemium outbound email:

```env
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
SMTP_FROM=
```

Use Gmail SMTP, Brevo, or Resend when you are ready to send real email. The current MVP stores campaigns but does not run bulk automation by default.

Optional paid providers for later:

```env
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=
AWS_REGION=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_S3_BUCKET=
```

Frontend config:

```env
VITE_API_URL=http://localhost:4000/api
VITE_GOOGLE_MAPS_BROWSER_KEY=
```

## Local Setup

Install dependencies:

```bash
npm install
```

Start database services. Redis is optional for local MVP because `REDIS_ENABLED=false` runs verification inline:

```bash
docker compose up -d
```

To use BullMQ workers later, run Redis and set:

```env
REDIS_ENABLED=true
```

Create env files:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

Run API and web together:

```bash
npm run dev
```

Run individually:

```bash
npm run dev:api
npm run dev:web
```

## How To Use The System

1. Register an account from the login screen.
2. Choose a subscription plan. The plan controls maximum search radius.
3. Go to Discovery and search by category, city, radius, and optional rating filter.
4. Results come from Google Places and render on a Google map.
5. Save businesses as leads. Add an email when prompted, or let the backend try to extract public contacts from the business website.
6. Email verification runs with free syntax, disposable-domain, and MX-record checks.
7. Go to CRM and move leads through `New`, `Contacted`, `Qualified`, `Proposal`, `Won`, or `Lost`.
8. Create campaigns from Campaigns. For the free MVP, use email campaign records without bulk automation.
9. Use Messages for internal team collaboration.
10. Check Dashboard for cached businesses, saved leads, campaigns, pipeline value, and recent activity.

## API Summary

Authentication:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `GET /api/auth/me`

Discovery:

- `GET /api/discovery?query=Dentists&location=Rajkot&radiusKm=20`

Leads and CRM:

- `GET /api/leads`
- `POST /api/leads`
- `PATCH /api/leads/:id`
- `POST /api/leads/:id/notes`
- `POST /api/leads/:id/tasks`

Campaigns:

- `GET /api/campaigns`
- `POST /api/campaigns`
- `PATCH /api/campaigns/:id/status`

Calls and messages:

- `POST /api/calls`
- `GET /api/messages`
- `POST /api/messages`

Dashboard:

- `GET /api/dashboard`

## Production Notes

- Replace development JWT secrets with long random values.
- Keep Google Places requests cached and monitor API quotas.
- Restrict Google keys by API, server IP, and browser origin before production.
- Add SPF, DKIM, and DMARC before enabling cold email.
- Keep unsubscribe and STOP handling in every outbound channel.
- Keep call recording disabled unless the jurisdiction and user consent allow it.
- Use managed MySQL, managed Redis, HTTPS, and private object storage in production.

## Current Integration Status

Implemented directly:

- Auth, roles, dashboard, Google Places discovery, lead CRM, basic email verification, website contact extraction, campaigns, call logging model, messages, Sequelize schema, queues.

Implemented with provider fallback/stubs:

- Discovery uses Google Geocoding and Google Places with no dummy fallback.
- Email verification uses syntax, disposable-domain, and MX checks.
- Campaign sending, Twilio calling, WhatsApp, S3 signed URLs, and AI features have data models or placeholders, but provider execution adapters still need to be connected before production use.
