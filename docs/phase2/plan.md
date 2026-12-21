# Phase 2 work plan

This is a work plan. Planned features are not marked as finished.

## Current state

- Reviewed on 21 December 2026 against main `021aa56`.
- Phase 1 pages and authentication, cart, checkout, order history, D1 integration, and booking APIs exist.
- Cart fixes PR #22, Cloudflare PR #35, and D1/checkout PR #36 are merged.
- Six planned menu features and two booking UI features are not integrated in main. Issues #23 to #30 remain open at review time.
- A public URL is recorded: https://olive-table.atefclouds.workers.dev. Signed-in production smoke tests still need evidence.
- Main Actions deployment succeeded in run 50734824775 after checks. Enhanced browser/migration/smoke gating is in review.
- SRS and six diagrams were published through merged PR #37; retry code and tests through merged PR #39. Diagram and status updates for those changes are on the enhancement branch.
- [Remaining work and evidence](checklist.md), [SRS](srs.md), [diagrams](diagrams/README.md), [milestone record](milestones.md).

## Backlog links

All the following issues are assigned and linked to the Phase 2 milestone.
Adding them to the Project board remains a separate task; the current automation
credential does not have Project write scope.

| Owner | Work |
| --- | --- |
| Yassin | [Price sort 23](https://github.com/atefclouds/restaurant-phase1/issues/23), [Price range 24](https://github.com/atefclouds/restaurant-phase1/issues/24) |
| Hogan | [Dish details 25](https://github.com/atefclouds/restaurant-phase1/issues/25), [Diet filter 26](https://github.com/atefclouds/restaurant-phase1/issues/26) |
| Mohab | [Favorites 27](https://github.com/atefclouds/restaurant-phase1/issues/27), [Compare 28](https://github.com/atefclouds/restaurant-phase1/issues/28) |
| Adham | [Booking form 29](https://github.com/atefclouds/restaurant-phase1/issues/29), [My bookings 30](https://github.com/atefclouds/restaurant-phase1/issues/30) |
| Atef | [Cart 19](https://github.com/atefclouds/restaurant-phase1/issues/19), [Checkout and orders 31](https://github.com/atefclouds/restaurant-phase1/issues/31), [Data and API 32](https://github.com/atefclouds/restaurant-phase1/issues/32), [Docs 33](https://github.com/atefclouds/restaurant-phase1/issues/33), [Deployment 34](https://github.com/atefclouds/restaurant-phase1/issues/34) |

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

1. Publish the SRS, diagrams, updated setup, and milestone record in a documentation PR linked to #33.
2. Implement #23..#30 on separate feature branches with individual commits and tests. Reuse the shared booking API.
3. Maintain route/auth/data ownership tests and add browser checks for the integrated flows.
4. Fix the order retry duplication risk and verify error recovery.
5. Configure Actions deployment after CI, then verify the live signed-in flows.
6. Update the board with real status, dates, priorities, and estimates; record real Scrum meetings.
7. Rehearse: each member shows two features and their own commits and PRs.

## Extra work required by the announcement

- [x] SRS content published through PR #37; current implementation status updates in review.
- [x] Six diagrams published through PR #37; retry/deployment updates in review. Confirm additional lecture models.
- [ ] Backlog with owners, status, priority, estimates and real dates.
- [ ] Milestone notes inside this repo, not only on GitHub.
- [ ] Real Scrum meeting summaries inside this repo.
- [ ] Tests for core functions, UI flows, authentication and data access rules.
- [x] Baseline deployment from Actions verified. Enhanced browser/migration/smoke gate pending merge.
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
