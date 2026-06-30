# Requirements Summary From Provided PDF

The source document describes a SaaS product for freelancers, agencies, and small sales teams that need geography-aware lead generation and outreach.

MVP scope:

- Authentication.
- Google Maps / Places business search.
- Radius-based subscription limits.
- Lead saving.
- Email and phone verification.
- Lightweight CRM.

Primary modules:

- Business discovery through Google Places, Geocoding, and Maps JavaScript APIs.
- Lead verification through providers such as ZeroBounce, Hunter.io, NeverBounce, and Twilio Lookup.
- Outreach through email, calls, SMS, WhatsApp, and internal chat.
- Collaboration with teams, assignments, notes, saved searches, and activity timelines.
- CRM stages: New, Contacted, Qualified, Proposal, Won, Lost.

Technology stack from the document:

- Frontend: React with Vite.
- Backend: Node.js and Express.
- Database: MySQL with Sequelize.
- Realtime: Socket.io.
- Queue: BullMQ on Redis.
- Storage: AWS S3.
- Deployment targets: Vercel for frontend and AWS EC2/Railway/Render for backend.

Free MVP substitutions implemented:

- Google Maps / Places powers business search and map display.
- Paid verification providers replaced with syntax, disposable-domain, and MX-record checks.
- Hunter-style lead finding replaced with public website contact extraction.
- S3 replaced with local `uploads/` storage for initial development.
- Twilio calling/SMS is deferred; call records and campaign types remain in the data model for later.

Subscription radius limits:

- Basic: 10 km.
- Go: 20 km.
- Pro: 100 km.
- Max: unlimited.
