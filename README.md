# LeadOrbit

LeadOrbit is a freelancer and agency outreach platform based on the supplied product documentation. This MVP is configured with Google Maps / Places discovery, local MySQL, optional local Redis, basic email verification, local uploads, CRM, campaigns, and team collaboration.

## Project Structure

```text
LeadOrbit/
  apps/
    api/                 Node.js + Express + Sequelize API
    web/                 React + Vite workspace UI
  docs/
    IMPLEMENTATION_GUIDE.md
  docker-compose.yml     MySQL and Redis for local development
```

## Quick Start

1. Install dependencies:

```bash
npm install
```

2. Create environment files:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

3. Start MySQL and Redis:

```bash
docker compose up -d
```

4. Run the app:

```bash
npm run dev
```

5. Open the web app:

```text
http://localhost:5173
```

The API runs at:

```text
http://localhost:4000/api
```

Discovery uses Google Geocoding and Google Places Text Search. Set `GOOGLE_MAPS_API_KEY` for the API and `VITE_GOOGLE_MAPS_BROWSER_KEY` for the web map before searching.

## Core Features Implemented

- JWT registration, login, refresh, and current-user endpoint.
- Role-aware API middleware for owner, manager, freelancer, caller, and viewer.
- Subscription radius enforcement: Basic 10 km, Go 20 km, Pro 100 km, Max unlimited.
- Google Places discovery service with 30-day cache by Google place id.
- Google Maps result pins in the discovery workspace.
- Lead saving, assignment, free email syntax/MX verification queue, CRM stages, notes, and tasks.
- Campaign creation and status control for email, SMS, WhatsApp, and calls.
- Call logging data model with duration, status, notes, and local/future recording URL fields.
- Internal and outreach messages with Socket.io event broadcasting.
- Dashboard metrics and activity log capture.
- MySQL schema modeled with Sequelize.

See [docs/IMPLEMENTATION_GUIDE.md](docs/IMPLEMENTATION_GUIDE.md) for free MVP setup, optional paid keys, and production notes.
