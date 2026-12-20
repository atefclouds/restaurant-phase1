# Phase 2 work plan

This is a work plan. Planned features are not marked as finished.

## Current state

- Phase 1 menu, search, type filter and sign-in exist.
- Atef added the cart in issue #19 and PR #20.
- Cart checks and lint fixes are on `fix/phase2-cart-checks`.
- No live app URL has been verified yet.

## Small features for each member

Each member must write real code, use their own commits and explain it.
Each feature needs its own issue, branch, tests and reviewed PR.
These are proposed assignments; course staff decide whether a feature meets the rubric.

| Member | Feature | Done when |
| --- | --- | --- |
| Yassin | Price sort | Low-to-high and high-to-low work with search and type filters. |
| Yassin | Price range filter | Min/max inputs filter the menu; bad ranges show a clear message. |
| Hogan | Dish details | Each dish opens its own page; an unknown dish gives a 404. |
| Hogan | Diet filter | Users can filter dishes by verified diet tags stored in menu data. |
| Mohab | Favorites | Add, remove and view favorite dishes; they survive reload on this browser. |
| Mohab | Compare dishes | Compare up to three dishes by price, type and diet tags. |
| Adham | Table booking form | Submit a valid future booking to the shared API; show errors and success. |
| Adham | My bookings | Show own saved bookings and cancel an eligible booking through the API. |
| Atef | Shopping cart | Add, change and remove dishes; test totals, storage and bad saved data. |
| Atef | Checkout and my orders | Signed-in users place cash-on-delivery orders and view only their own orders. |

Atef owns the shared database/API setup, booking API access rules, integration,
CI/CD and deployment. Adham owns the two booking UI features and their UI tests.
The split must be clear in issues and commits; do not claim another person's code.
No real online payment is in this scope.

## Order

1. Review and merge the cart and lint fixes after green CI.
2. Create the ten feature issues on the Phase 2 milestone; link the existing cart issue.
3. Agree on data shapes for dishes, orders and bookings before connecting their pages.
4. Atef sets up persistent data and APIs; teammates work on their small features.
5. Keep the SRS, diagrams and test links up to date as each feature is completed.
6. Deploy through GitHub Actions only after checks pass; verify the live app.
7. Rehearse: each member shows two features and their own commits and PRs.

## Extra work required by the announcement

- [ ] Full SRS with scope, actors, functional and quality requirements and acceptance rules.
- [ ] Use Case, Sequence and Class diagrams, plus other models required in lectures.
- [ ] Backlog with owners, status, priority, estimates and real dates.
- [ ] Milestone notes inside this repo, not only on GitHub.
- [ ] Real Scrum meeting summaries inside this repo.
- [ ] Tests for core functions, UI flows, authentication and data access rules.
- [ ] Automated deployment from GitHub Actions.
- [ ] README with a direct live URL and complete local setup.
- [ ] All five members ready to attend and explain their own work.

## Team meeting note format

Save a note after a real meeting as `docs/phase2/meetings/YYYY-MM-DD.md`.
Record the date, people present, work shown, blockers, decisions and next tasks.
Do not invent past meetings or mark absent members as present.

## Milestone record

Phase 2 milestone: https://github.com/atefclouds/restaurant-phase1/milestone/2

The due date recorded on GitHub during the 20 December review was 21 December 2026.
Confirm it matches the actual discussion slot before scheduling the remaining work.
