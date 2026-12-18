# Rakt Milan

A responsive React + TypeScript prototype for a humanitarian platform focused on blood donation assistance and organ donation awareness in India.

## Run locally

- Install Node.js 20.19+ or 22.12+.
- `npm install`
- `npm run dev`
- `npm run build` for a production build.
- `npm run lint` for Oxlint.

## Routes

- `/` — public homepage and service overview.
- `/find-blood` and `/blood-banks` — sample centre search, blood-group and city filters, contact links, and illustrative map.
- `/donate` — validated donor interest form and confirmation.
- `/donor-dashboard` — simulated availability toggle, sample request, and donation activity.
- `/camps` — sample camp listings.
- `/organization/camps/new` — simulated camp submission and review status.
- `/organ-donation` — awareness and family conversation note; links to NOTTO.
- `/organization` — partner workspace with simulated verification and camp management.
- `/organization/register` — organization onboarding form and review state.
- `/admin` — administrator overview with illustrative review queues.
- `/notifications` — sample notification cards.
- `/resources` — FAQs and safety guidance.
- `/about` — mission and future animal welfare module marked as coming soon.
- `/login` — simulated sign-in state.

## Data and safety

This is a frontend-only demonstration. All blood centre listings, availability descriptions, camp details, and dashboard figures are sample data. The nearby donor match, current availability, WhatsApp alert creation, and reply states are simulated with fictional opted-in profiles. No API, database, real donor directory, WhatsApp delivery, live inventory, map service, notifications, or role-based authorization is connected. Do not rely on these listings for an emergency; contact a hospital or licensed blood centre directly. Donor screening is performed by an authorized centre. Organ donation pledge guidance is linked to NOTTO; notes in this prototype are not official registration. NOTTO's helpline is 1800-11-4770.

The language selector is a UI demonstration; page copy currently remains in English. FastAPI, PostgreSQL/PostGIS, secure authentication, verified organization workflows, and production-grade accessibility and localization require a subsequent integration phase.

