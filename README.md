# Vegh Motors — Motorcycle Service Website

A polished Next.js + TypeScript prototype for **Vegh Motors**, positioned as an independent, multi-brand motorcycle and two-wheeler workshop in Sivanchetti Gardens, Bengaluru. The project deliberately avoids claims of manufacturer authorization, awards, ratings, certifications or other unverified business facts.

## Business problem
Motorcycle owners need a simple way to understand workshop services, submit service requests, communicate symptoms, track a request and contact a local workshop. A workshop also needs a structured view of incoming requests.

## Proposed solution
A responsive customer website with a multi-step booking flow, service catalogue, booking-status lookup, contact/enquiry storage and a protected demonstration admin dashboard. The current demo persists records in browser local storage so it can be shown without provisioning a backend.

## Main features
- Responsive landing page and mobile navigation
- Motorcycle-only, multi-brand service catalogue
- Multi-step booking form with Zod + React Hook Form validation
- Past-date prevention, duplicate-click/loading protection and review step
- Unique booking references
- Booking status lookup using reference + registered mobile
- Contact form persisted locally for the demo
- Gallery with lightbox and lazy-loaded Next Image
- FAQ accordion
- Demonstration admin sign-in, filters/search, status updates and CSV export
- Central business configuration in `src/lib/config.ts`
- SEO metadata, Open Graph metadata, sitemap, robots and MotorcycleRepair structured data
- 404, loading and error states
- Privacy, terms and cancellation pages

## Technology stack
- Next.js App Router
- TypeScript
- Tailwind CSS
- React Hook Form + Zod
- Lucide React
- Framer Motion dependency included for future motion enhancements
- Browser localStorage mock persistence for the current demo

## Architecture
```text
Customer
   |
   v
Website / Next.js UI
   |
   v
Booking & Contact UI
   |
   v
Mock Persistence (localStorage)
   |
   +--------------------+
   |                    |
   v                    v
Booking Status       Admin Dashboard

Production target:
Customer -> Website -> Booking API -> Database
Administrator -> Dashboard -> Booking API -> Database
```

## Folder structure
```text
src/
  app/                 App Router pages, metadata and route-level states
  components/          Reusable UI components
  lib/
    config.ts          Editable business information and content
    storage.ts         Mock persistence and booking utilities
    types.ts           Shared TypeScript data model
public/                Static assets
 tests/                Vitest smoke tests
```

## Installation
Requirements: Node.js 20+ recommended.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### Environment variables
```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_WHATSAPP_NUMBER=919999999999
NEXT_PUBLIC_ADMIN_DEMO_EMAIL=admin@veghmotors.example
NEXT_PUBLIC_ADMIN_DEMO_PASSWORD=DemoOnly123!
```

These are **demonstration values only**. In a real deployment, use server-side authentication and never expose real credentials through `NEXT_PUBLIC_*` variables.

## Demo admin
Go to `/admin` and use the values from `.env.local`. They are intended only for project demonstration. Replace the authentication layer before production deployment.

## Business configuration
Edit `src/lib/config.ts` to replace:
- Verified address
- Phone and WhatsApp number
- Email
- Business hours
- Landmark
- Map query
- Workshop-specific experience statement
- Supported brand examples
- Genuine gallery images
- Genuine customer testimonials

Do not publish placeholders as if they were verified facts.

## Data model
The demo follows these entities:

**Customer**: id, name, phone, email, preferredContactMethod

**Motorcycle**: id, customerId, manufacturer, model, registrationNumber, manufactureYear, fuelType, odometer

**Booking**: id, referenceNumber, customerId, motorcycleId, serviceType, issueDescription, preferredDate, preferredTime, pickupDropRequired, roadsideAssistanceRequired, attachmentUrl, status, estimatedCost, finalCost, customerApproval, createdAt, updatedAt

**Status history**: id, bookingId, previousStatus, newStatus, note, changedAt

The local demo stores customer/motorcycle information nested inside a booking for simplicity. A production database should normalize these tables and create a separate status-history table.

## Production backend plan
Replace `src/lib/storage.ts` with API calls to a server-side route or separate service. Recommended stack: Next.js route handlers + PostgreSQL/Neon/Supabase/Prisma or another approved database. Add:
- Server-side Zod validation
- Authentication and role-based authorization
- Secure file uploads with MIME/size checks and malware scanning
- CSRF protections where applicable
- Rate limiting on public booking/contact endpoints
- Audit/status history
- Secure admin sessions
- Database backups and retention policies
- Email/WhatsApp provider integrations only after credentials and consent are configured

## Testing
Run:
```bash
npm test
npm run build
```

The included Vitest smoke tests cover booking reference shape, past-date logic and reference+phone status lookup. For a production system, add Playwright end-to-end tests for booking submission, responsive navigation, admin authorization, accessibility and server-side validation.

## Accessibility checklist
- Semantic headings and landmarks
- Descriptive labels
- Visible focus states
- Keyboard-friendly navigation and buttons
- `lang="en"`
- Descriptive image alt text
- Accessible status/error messaging
- Mobile-friendly controls

## SEO
The project includes page metadata, Open Graph defaults, `robots.txt`, `sitemap.xml` and `MotorcycleRepair` structured data. Replace the placeholder location/address data before publishing structured data to search engines.

## Deployment
1. Verify every business detail in `src/lib/config.ts`.
2. Replace remote demonstration images with owned/licensed workshop photographs.
3. Implement server persistence and authentication.
4. Add production environment variables in the hosting platform.
5. Run `npm run build`.
6. Deploy to a Next.js-compatible host.
7. Configure the real domain, sitemap URL, analytics/consent only if needed, and monitoring.

## Screenshots
Add final screenshots here after the verified UI is running:
- `/` Home
- `/services` Services
- `/book` Booking flow
- `/status` Booking status
- `/admin` Admin dashboard
- Mobile navigation

## Known limitations
- Booking and enquiries currently use browser localStorage, so records are device/browser-specific.
- Admin authentication is demonstration-only.
- No real email, WhatsApp API, payment gateway or database is connected.
- Attachment upload is described in the UI but intentionally not persisted in the local demo.
- Business address, phone, email, hours, ratings and other unverified information remain placeholders.
- Remote Unsplash images are demonstration assets and should be replaced with properly licensed/genuine workshop images.

## Future improvements
- PostgreSQL database and API layer
- Real admin authentication and role-based access
- Customer SMS/WhatsApp/email notifications
- Service estimate approval workflow
- Technician assignment and job cards
- Parts inventory
- Invoice generation
- Service history per motorcycle
- Secure image/document upload
- Analytics dashboard
- Automated accessibility and performance regression tests

## Project note
This is a student engineering/entrepreneurship prototype. The content intentionally separates confirmed business positioning from demonstration placeholders so the final website can be populated with verified Vegh Motors information before public launch.
