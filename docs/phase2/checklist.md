# Phase 2 - Remaining Work

Reviewed: 21 December 2026 | main: 4946017 | Documentation changes are local until their PR is merged.

## Course requirements

| Requirement | Evidence now | Still needed |
| --- | --- | --- |
| Two features per student | Atef cart and checkout/orders are merged | Other four students: two features each, real commits and finished feature PRs |
| Branch and PR workflow | Feature PR history exists | Continue one branch/PR per feature; demonstrate reviews and links |
| Backlog and GitHub Project | Assigned issues #23..#34 and public board link exist | Verify all cards, status, priority, estimates, and real dates on the board |
| Milestones in repo | milestones.md records this review snapshot | Team confirms schedule; update actual completed outcomes |
| Scrum summaries in repo | No real meeting summaries found | Team supplies actual meetings/attendees/decisions; record them without invented history |
| Comprehensive tests | Five helper test files; earlier review: 73 pass | Maintained route/auth/ownership/failure tests and core browser flows |
| System design | Six diagrams prepared with current/planned labels | Publish them; confirm extra lecture models if any |
| SRS and technical docs | Expanded SRS, API, cart, and setup docs | Team review, update with feature changes, publish via PR |
| README and live link | Local README updated with public URL and D1 setup | Publish and run setup/signed-in live checks |
| Actions testing + deployment | CI runs lint/tests/build; public Worker URL exists | Add deployment job after green CI, configure secrets, record successful Actions deployment |
| Discussion readiness | Owners and feature acceptance rules documented | All five attend and explain their two features, code, commits, and PRs |

## Eight unintegrated features

| Member | Feature 1 | Feature 2 |
| --- | --- | --- |
| Yassin | #23 Price sort | #24 Price range |
| Hogan | #25 Dish details | #26 Diet filter |
| Mohab | #27 Favorites | #28 Compare up to three dishes |
| Adham | #29 Booking form | #30 My bookings and eligible cancellation |

Current main does not include these eight UI features. Booking APIs already exist for Adham to use. Atef handles shared integration, tests, deployment, and the order retry issue. Do not count the same person's code as another person's contribution.

## Additional code issue

Order POST has no server idempotency key. A client retry after a lost success response can save a second order. Add a tested server-side solution and update the checkout sequence/limits when fixed.

## Final live check to record

- Signed-out users cannot read or create private records.
- Sign in; add items; place a valid cash order; total matches trusted prices; cart clears only after success.
- Reload My Orders and confirm the saved order persists.
- Submit a future booking, reload the list, cancel an eligible record, and verify its saved status.
- A second account cannot see or cancel the first account's records.
- Verify menu features, cart/favorites reload, navigation, and forms on desktop and mobile.
- Show a successful Actions deployment for the intended main commit.

Record the date, revision, result, and redacted evidence. These bullets are pending checks, not a record that they passed.
