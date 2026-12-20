# Olive Table Restaurant

CSCI313 Software Engineering: a working restaurant menu and authenticated account demo.

Phase 2 work is in progress. Live deployment is not configured yet.

## Project management

- [Project board](https://github.com/users/atefclouds/projects/3/views/2) 
- [Task schedule, priorities, and estimates](https://github.com/users/atefclouds/projects/3/views/1)
- [Phase 1 milestone](https://github.com/yassine-exe/restaurant-phase1/milestone/1)
- [Requirements](docs/requirements.md)
- [Phase 2 work plan](docs/phase2/plan.md)
- [Cart rules and checks](docs/phase2/cart.md)
- [Phase 2 milestone](https://github.com/atefclouds/restaurant-phase1/milestone/2)

## Implemented features

- Responsive restaurant homepage, dish cards, prices, and descriptions.
- Name search, category filtering, and a no-results message.
- Responsive navigation and a mobile menu.
- Contact footer with phone/email links and opening hours.
- Sign-up, sign-in, sign-out, and an account page protected by a server-side session check.
- Shopping cart with add/remove, quantities, totals, header count and browser storage.

Menu prices, contact details, and opening hours are sample data for the demo.

## Team responsibilities

| Student | GitHub | Implementation |
| --- | --- | --- |
| Yassin | [yassine-exe](https://github.com/yassine-exe) | Requirements, menu data/search helper, search tests, initial CI |
| Hogan | [AdhamNady](https://github.com/AdhamNady) | Homepage, menu UI, category filter |
| Mohab | [MohabSalama823](https://github.com/MohabSalama823) | Header, navigation, mobile menu |
| Adham | [domamagdy13-ops](https://github.com/domamagdy13-ops) | Footer, contact links, opening hours |
| Atef | [atefclouds](https://github.com/atefclouds) | Authentication, protected account page, authentication integration |

## Run locally

Use Node.js 24 and Git. The following commands are for Windows PowerShell:

```powershell
git clone https://github.com/atefclouds/restaurant-phase1.git
cd restaurant-phase1/web
npm.cmd ci
```
Create `web/.env.local` with the team development authentication configuration:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
CLERK_SECRET_KEY=YOUR_SECRET_KEY
```

Get the values privately from the team lead. This file is ignored by Git.
Keep actual keys out of commits and issues.

Start the application from the `web` folder:

```powershell
npm.cmd run dev
```

Open the `Local` URL printed by the server. Authentication requires internet access.

## Checks and CI

From the `web` folder:

```powershell
npm.cmd run lint
npm.cmd test
npm.cmd run build
```

The tests cover menu search, cart helpers and safe cart storage. GitHub Actions installs dependencies, runs lint and all tests, and builds the app on pushes and pull requests. The build obtains `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` from a repository Actions secret; the backend secret key is not required for the CI build.

## Live application

Not deployed yet. Add the direct public URL here after deployment and a live smoke test. The current workflow checks code; it does not deploy.

## Demonstration checklist

1. Show the menu, search for a dish, select a category, and show the empty-results state.
2. Resize the browser and demonstrate the mobile menu and Contact link.
3. Open `/account` while signed out and show the redirect to `/sign-in`.
4. Create or sign into a test account, show its account information, then sign out.
5. Show the board, assignees, dates, priorities, estimates, and milestone.
6. Show each member's commits and pull requests, the [reported test-script bug](https://github.com/yassine-exe/restaurant-phase1/issues/4), and the [CI runs](https://github.com/yassine-exe/restaurant-phase1/actions).

[PR #5](https://github.com/yassine-exe/restaurant-phase1/pull/5) is an example of a code review recorded before merging.
