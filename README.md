# Olive Table Restaurant

CSCI313 Software Engineering: a restaurant menu, cart, authenticated checkout, and saved orders demo.

Phase 2 work is in progress. [Open the live application](https://olive-table.atefclouds.workers.dev).

Cloudflare deployment through GitHub Actions succeeded in [run 50734824775](https://github.com/atefclouds/restaurant-phase1/actions/runs/50734824775). Signed-in production flows still need a recorded smoke test. Browser gating, migration automation, and post-deploy health checks are prepared on the review branch.

## Project management

- [Project board](https://github.com/users/atefclouds/projects/3/views/2) 
- [Task schedule, priorities, and estimates](https://github.com/users/atefclouds/projects/3/views/1)
- [Phase 1 milestone](https://github.com/yassine-exe/restaurant-phase1/milestone/1)
- [Requirements](docs/requirements.md)
- [Phase 2 work plan](docs/phase2/plan.md)
- [Software Requirements Specification](docs/phase2/srs.md)
- [Design diagrams](docs/phase2/diagrams/README.md)
- [API contracts](docs/phase2/api.md)
- [Remaining Phase 2 work](docs/phase2/checklist.md)
- [Milestone record](docs/phase2/milestones.md)
- [Cart rules and checks](docs/phase2/cart.md)
- [Phase 2 milestone](https://github.com/atefclouds/restaurant-phase1/milestone/2)

## Implemented features

- Responsive restaurant homepage, dish cards, prices, and descriptions.
- Name search, category filtering, and a no-results message.
- Responsive navigation and a mobile menu.
- Contact footer with phone/email links and opening hours.
- Sign-up, sign-in, sign-out, and an account page protected by a server-side session check.
- Shopping cart with add/remove, quantities, totals, header count and browser storage.
- Authenticated cash-on-delivery checkout with trusted server prices and atomic order/item storage.
- Personal saved order history backed by Cloudflare D1.
- Booking create/list/cancel APIs with session ownership checks and future Cairo time validation.

Booking screens, price sort, price range, dish details, diet filter, favorites, and comparison are planned; they are not integrated in the inspected main revision. See the [feature plan](docs/phase2/plan.md).

Menu prices, contact details, and opening hours are sample data for the demo.

## Team responsibilities

| Student | GitHub | Implementation |
| --- | --- | --- |
| Yassin | [yassine-exe](https://github.com/yassine-exe) | Requirements, menu data/search helper, search tests, initial CI |
| Hogan | [AdhamNady](https://github.com/AdhamNady) | Homepage, menu UI, category filter |
| Mohab | [MohabSalama823](https://github.com/MohabSalama823) | Header, navigation, mobile menu |
| Adham | [domamagdy13-ops](https://github.com/domamagdy13-ops) | Footer, contact links, opening hours |
| Atef | [atefclouds](https://github.com/atefclouds) | Authentication, cart, checkout/orders, D1, booking APIs, Cloudflare integration |

The first four rows describe the Phase 1 implementation. Their two-feature Phase 2 assignments and current status are in the [work plan](docs/phase2/plan.md). Assignments are not completed contributions.

## Run locally

Use Node.js 24 and Git. The following commands are for Windows PowerShell:

```powershell
git clone https://github.com/atefclouds/restaurant-phase1.git
cd restaurant-phase1/web
npm.cmd ci
```
While inside `web`, create `.env.local` with the team development authentication configuration:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
CLERK_SECRET_KEY=YOUR_SECRET_KEY
```

Get the values privately from the team lead. This file is ignored by Git.
Keep actual keys out of commits and issues.

Prepare the local D1 database, then start the application from the `web` folder:

```powershell
npx.cmd wrangler d1 migrations apply olive-table-db --local
npm.cmd run dev
```

Open the `Local` URL printed by the server. Authentication requires internet access.

OpenNext initializes the local Cloudflare bindings from `next.config.mjs` and `wrangler.jsonc`. The `--local` migration creates local development tables; it does not modify the production database. Keep the same local Wrangler state for later development sessions. Without migrated local tables, order and booking requests can fail.

For the Cloudflare runtime, OpenNext builds `.open-next` and Wrangler uses the `DB` binding. The hosting configuration and versioned SQL migration are committed; Clerk secrets belong in local/hosting secret configuration, not in tracked files.

## Checks and CI

From the `web` folder:

```powershell
npm.cmd run lint
npm.cmd test
npm.cmd run build
npx.cmd playwright install chromium
npm.cmd run test:e2e
```

Seven Node test files cover menu, cart, storage, validation, real API routes, ownership, retries, and transaction rollback (88 tests). Playwright adds guest/browser and real Clerk development-session flows. The expanded browser gate is pending merge into main. GitHub Actions installs dependencies, runs lint and all tests, and builds the app on pushes and pull requests. The build obtains `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` from an Actions secret. Browser tests also require its matching development `CLERK_SECRET_KEY`. Authenticated tests create synthetic +clerk_test accounts, use real Clerk sessions, and clean up their local D1 rows and test accounts; they do not bypass app authentication.

## Live application

[Olive Table on Cloudflare Workers](https://olive-table.atefclouds.workers.dev)

GitHub Actions now builds and deploys after CI. [Successful deployment](https://github.com/atefclouds/restaurant-phase1/actions/runs/50734824775). Confirm that any independent Cloudflare Git deployment path follows the intended release gate. See [deployment setup](docs/phase2/deployment.md) and [current review](docs/phase2/review-2026-12-21.md).

## Demonstration checklist

1. Show the menu, search for a dish, select a category, and show the empty-results state.
2. Resize the browser and demonstrate the mobile menu and Contact link.
3. Open `/account` while signed out and show the redirect to `/sign-in`.
4. Create or sign into a test account, show its account information, then sign out.
5. Show the board, assignees, dates, priorities, estimates, and milestone.
6. Show each member's commits and pull requests, the [reported test-script bug](https://github.com/yassine-exe/restaurant-phase1/issues/4), and the [CI runs](https://github.com/yassine-exe/restaurant-phase1/actions).
7. Add cart items, place a test cash order, reload My Orders, and explain server prices and ownership checks.
8. Demonstrate each completed Phase 2 team feature. Show booking screens only after they are integrated; the APIs exist today.
9. Show the SRS, diagrams, real Scrum summaries, milestone records, and successful Actions deployment when completed.

[PR #5](https://github.com/yassine-exe/restaurant-phase1/pull/5) is an example of a code review recorded before merging.
