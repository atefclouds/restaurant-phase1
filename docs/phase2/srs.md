# Olive Table — Phase 2 Software Requirements Specification

Version: 1.0 | Updated: 21 December 2026

This is the target specification. Section 9 records the implementation status; a requirement is not evidence that a feature is finished. The reviewed main commit is `021aa56`; browser/pipeline improvements are on `feature/actions-deployment` until merged.

## 1. Introduction

### 1.1 Purpose

This document defines the functional and non-functional requirements
for Phase 2 of the Olive Table restaurant website.

### 1.2 Project Scope

Phase 2 extends the existing restaurant website with enhanced menu
features, shopping cart functionality, order placement, table booking,
persistent data storage, automated testing, and cloud deployment.

## 2. System Architecture

- Frontend: Next.js and React.
- Backend: Next.js API Route Handlers.
- Authentication: Clerk.
- Database: Cloudflare D1 (SQLite).
- Hosting: Cloudflare Workers.
- Version Control: Git and GitHub.
- Continuous Integration: GitHub Actions.
- Testing: Node.js test runner and ESLint.

## 3. System Actors

### User (shared role)

Both guests and signed-in customers can browse, search, filter, read contact details, and manage a cart. Planned shared actions include price sort, price range, dish details, diet filter, favorites, and comparison.

### Guest

A guest inherits the shared User actions and can create an account or sign in.

### Customer

A customer inherits the shared User actions and can view their account, sign out, place delivery orders, view their own orders, create bookings, view their own bookings, and cancel eligible bookings.

### Clerk (external supporting actor)

Clerk provides account creation, sign-in, account identity, and sign-out. It is not a restaurant administrator. Credentials are not stored in D1.

## 4. Functional Requirements

### Phase 1 baseline: FR-01 to FR-07

These requirements remain part of the complete system. The original [Phase 1 requirements](../requirements.md) provide their history.

| ID | Requirement | Acceptance rule |
| --- | --- | --- |
| FR-01 | Home page | Show the restaurant name, introduction, and a working menu link. |
| FR-02 | Menu | Show at least six dishes with a unique ID, name, description, category, and EGP price. |
| FR-03 | Search and category filter | Match names without case or outer spaces; empty search shows all matching-category dishes; show a clear empty state. |
| FR-04 | Navigation | Home, Menu, Contact, and account/cart links work; mobile navigation opens and closes. |
| FR-05 | Contact | Show sample address, hours, phone, and email; phone/email use tel: and mailto:. |
| FR-06 | Authentication | Guests can sign up/sign in; signed-in users can sign out; the header reflects the session. |
| FR-07 | Account | Signed-out access redirects to sign-in; a signed-in customer sees only their own account data. |

### FR-08: Shopping Cart

The system shall allow both guests and signed-in customers to:

- Add dishes to the cart.
- Increase or decrease quantities.
- Remove dishes.
- View the total quantity and price.
- Preserve valid cart contents across browser reloads.
- Recover safely from invalid saved cart data.

### FR-09: Price Sorting

The system shall allow users to sort dishes by price
in ascending and descending order.

### FR-10: Price Range Filtering

The system shall allow users to filter dishes within
a selected price range.

### FR-11: Dish Details

The system shall allow users to view detailed information
about individual dishes.

### FR-12: Dietary Filtering

The system shall allow users to filter dishes using
available dietary information.

### FR-13: Favorites

The system shall allow users to add and remove favorite dishes
and view their selected favorites.

### FR-14: Dish Comparison

The system shall allow users to compare selected dishes
using available menu information.

### FR-15: Checkout

The system shall:

- Require authentication before accepting an order.
- Collect the customer's name, phone number, and delivery address.
- Display an order summary.
- Support cash on delivery.
- Validate order information on the server.
- Calculate prices using trusted menu data.
- Reject invalid dishes and quantities.
- Store orders and order items in the database.
- Clear the cart after successful order placement.

### FR-16: Order History

The system shall:

- Allow authenticated customers to view their own orders.
- Display order items, quantities, totals, dates, and status.
- Prevent customers from accessing other customers' orders.

### FR-17: Table Booking

The system shall:

- Require authentication before accepting a booking.
- Collect customer name, phone number, date, time, and guest count.
- Support optional booking notes.
- Reject invalid or past booking dates and times.
- Accept guest counts between 1 and 20.
- Store bookings persistently in the database.
- Assign new bookings a pending status.

### FR-18: Booking Management

The system shall:

- Allow customers to view their own bookings.
- Allow cancellation of eligible future bookings.
- Prevent unauthorized access and cross-user cancellation.
- Preserve booking records after cancellation.

## 5. Non-Functional Requirements

### NFR-01: Security

- Authentication shall be managed by Clerk.
- Protected operations shall verify the current user session.
- Database queries shall use parameterized statements.
- Customers shall only access their own orders and bookings.
- Sensitive credentials shall not be committed to GitHub.
- Order prices shall be validated on the server.

### NFR-02: Usability

- The interface shall support desktop and mobile devices.
- Forms shall provide clear labels and validation feedback.
- Navigation shall remain consistent across pages.
- Prices shall be displayed in Egyptian pounds (EGP).

### NFR-03: Reliability

- Orders and bookings shall use persistent database storage.
- Order creation shall preserve consistency between orders
  and their associated items.
- Invalid requests shall return appropriate error responses.
- Application errors shall not expose sensitive information.

### NFR-04: Maintainability

- Business logic shall be separated from user interface components.
- Database schema changes shall use versioned migrations.
- API contracts shall be documented.
- Development tasks shall use dedicated Git branches.

### NFR-05: Testing

- Core business logic shall have automated tests.
- Invalid inputs and boundary conditions shall be tested.
- Authentication and data ownership shall be verified.
- Linting and production builds shall complete successfully.

### NFR-06: Deployment

- The application shall be accessible through a public URL.
- Production data shall be stored in Cloudflare D1.
- GitHub Actions shall perform automated quality checks.
- Automated deployment through GitHub Actions shall be configured
  to satisfy the Phase 2 deployment requirement.

## 6. Database Requirements

The database contains three application tables. Migration 0002 adds nullable request_key/request_payload to orders and a unique index on (user_id, request_key). Existing orders retain NULL keys.

Tables:

- orders
- order_items
- bookings

Each order belongs to an authenticated customer.

Each accepted order must contain at least one order item. SQL alone permits zero child rows; API validation enforces this business rule.

Each booking belongs to an authenticated customer.

Customer identities are managed externally by Clerk.

## 7. External Interface Requirements

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | /api/orders | Create an order |
| GET | /api/orders | Retrieve personal orders |
| POST | /api/bookings | Create a booking |
| GET | /api/bookings | Retrieve personal bookings |
| PATCH | /api/bookings/[id] | Cancel an eligible booking |

Detailed request and response contracts are available in api.md.

## 8. Project Constraints

- Cash on delivery is the supported payment method.
- Real online payment processing is outside the current scope.
- Restaurant administration is outside the current scope.
- Real-time table capacity management is outside the current scope.
- Menu information is maintained in project data files.
- Authentication depends on the external Clerk service.

## 9. Implementation Status

| Feature | Status |
| --- | --- |
| Phase 1 website | Implemented |
| Authentication | Implemented |
| Shopping cart | Implemented |
| Checkout | Implemented |
| Order history | Implemented |
| Cloudflare D1 database | Binding and migrations 0001/0002 exist; 0002 applied locally and remotely successfully |
| Booking API | Implemented |
| Booking user interface | Not integrated in inspected main |
| Booking management interface | Not integrated in inspected main |
| Price sorting | Not integrated in inspected main |
| Price range filtering | Not integrated in inspected main |
| Dish details | Not integrated in inspected main |
| Dietary filtering | Not integrated in inspected main |
| Favorites | Not integrated in inspected main |
| Dish comparison | Not integrated in inspected main |
| Cloudflare deployment | Public URL recorded; signed-in production flow verification still required |
| GitHub Actions CI | Configured |
| GitHub Actions deployment | Main run 50734824775 deployed successfully after CI |

## 10. Verification Evidence

Evidence is dated and has limits:

- The earlier 21 December review recorded 73 passing unit tests and a passing lint check. This documentation edit does not rerun those checks.
- [CI run for main](https://github.com/atefclouds/restaurant-phase1/actions/runs/50688700660) records the quality checks and build for the inspected main revision.
- Main now has seven Node test files, including real-route/SQLite integration and checkout attempt recovery: 88 tests passed. Seven guest/browser/health checks and two real Clerk development-session flows passed locally in separate runs on the enhancement branch. Those browser gate changes are not yet in main.
- The maintained integration suite uses actual route source and migrations with simulated Clerk session identities and a SQLite D1 adapter. Authenticated browser tests separately use actual Clerk development sessions and local D1.
- Latest public Chromium check: HTTP 200, six menu cards; anonymous orders/bookings APIs return 401. Main Actions test/build and deployment jobs succeeded in [run 50734824775](https://github.com/atefclouds/restaurant-phase1/actions/runs/50734824775). Signed-in production writes, retrieval, and cancellation still need a recorded smoke test.
- Remote migration and local checkout demonstrations were reported in the earlier implementation session; this document does not claim a new run.

No requirement in this specification is marked verified solely because a diagram or helper test exists.

## 11. Public Deployment

https://olive-table.atefclouds.workers.dev

## 12. Technical References

- Next.js: https://nextjs.org/docs
- Clerk: https://clerk.com/docs
- Cloudflare D1: https://developers.cloudflare.com/d1/
- Cloudflare Workers: https://developers.cloudflare.com/workers/
- OpenNext: https://opennext.js.org/cloudflare
- GitHub Actions: https://docs.github.com/en/actions

## 13. Acceptance Rules and Traceability

The following rules define completion. Pending rules are target behavior, not current claims.

| Requirement | Acceptance checks | Implementation / planned owner | Verification |
| --- | --- | --- | --- |
| FR-08 Cart | Add, update, remove, and clear; quantities 1..99; correct item count and total; reload restores valid entries; bad saved entries do not crash the app. | Atef; CartProvider and cart helpers | cart.test.mjs, cart-storage.test.mjs; browser flow pending |
| FR-09 Price sort | Low-to-high and high-to-low work with the current search and filters; sort must not mutate the source menu. | Yassin; issue #23 | Feature tests and UI check pending |
| FR-10 Price range | Numeric min/max are inclusive; blank bounds are allowed; negative, nonnumeric, or reversed bounds show an error; clear restores the menu; compose with search, category, and sort. | Yassin; issue #24 | Boundary tests and UI check pending |
| FR-11 Dish details | Open each dish by ID; show name, description, category, and EGP price; unknown IDs return 404; allow return to menu. | Hogan; issue #25 | Valid/unknown-ID route checks pending |
| FR-12 Diet filter | Use explicitly maintained sample tags; selecting a tag shows matching dishes; All resets the tag filter; compose with other menu controls. Do not infer allergen safety. | Hogan; issue #26 | Tagged/untagged and combined filter tests pending |
| FR-13 Favorites | Add/remove a dish, show favorites and an empty state, and preserve valid IDs on reload in this browser; handle invalid stored data safely. | Mohab; issue #27 | State, storage, and UI checks pending |
| FR-14 Compare | Select up to three unique dishes; reject duplicates and a fourth dish; remove/clear selections; display price, category, and available diet tags. | Mohab; issue #28 | Limits, remove/clear, and UI checks pending |
| FR-15 Checkout | Require session; reject empty cart, unknown/duplicate IDs, and quantities outside 1..99; validate contact/address; calculate trusted server total; save order/items atomically; show success and clear only after success; keep cart on failure. | Atef; issue #31; checkout page and orders API | orders.test.mjs and api-integration.test.mjs pass; authenticated UI retry passed locally, CI integration pending merge |
| FR-16 Orders | Signed-in customer sees only their stored orders, item snapshots, quantities, total, date, and status; signed-out user cannot read records; empty history is clear. | Atef; issue #31; orders page/API | Maintained ownership API tests pass; real-session browser checks passed locally, browser CI gate pending merge |
| FR-17 Booking | Require session; accept valid future Cairo date/time and 1..20 guests; validate contact and notes; save pending request; show success/error and prevent simultaneous UI submissions. | Atef API, Adham UI; #32 and #29 | bookings.test.mjs covers input; UI/integration pending |
| FR-18 My bookings | List only own records; empty state; cancel only own future pending/confirmed booking; preserve cancelled row; show failure for past, cancelled, missing, or other-user booking. | Atef API, Adham UI; #32 and #30 | Conditional-update API tests pass; real-session API flow passed locally; booking UI remains unimplemented |

Source files are under [web/src](../../web/src) and tests under [web/tests](../../web/tests).

### Input and data rules

- Customer name: trimmed, 2..100 characters. Phone: 10..15 digits with an optional leading plus.
- Delivery address: trimmed, 5..500 characters. Notes: optional, trimmed, at most 500 characters.
- Order input is a nonempty list of unique numeric menu IDs and integer quantities 1..99. The server ignores client price claims and creates string dish IDs in saved line items.
- Price and total use integer EGP. New orders use cash_on_delivery and pending status.
- Booking date must be a real YYYY-MM-DD date. Time is HH:mm in Africa/Cairo, strictly later than the server's current Cairo minute. Guests must be an integer 1..20.
- Orders and bookings store the owner ID from the session, never from a trusted body parameter.
- Persisted status values are pending, confirmed, completed, cancelled. Only booking cancellation has an app status-update API today.
- API results: 200 for read/cancel, 201 for create, 400 for bad input, 401 without a session, 404 for missing/ineligible booking cancellation, and 500 for server failures. See [API contracts](api.md).

### Quality acceptance

| Requirement | Completion evidence |
| --- | --- |
| NFR-01 Security | Maintained tests deny anonymous access and cross-user reads/cancellation; parameterized queries; no committed secrets; server price checks. |
| NFR-02 Usability | Verify navigation and core forms at 360px and 1280px widths; labeled controls, keyboard access, readable validation, and EGP prices. These widths are project acceptance targets. |
| NFR-03 Reliability | Failed order batch leaves no partial order; failed request keeps cart; invalid saved state recovers; errors do not expose secrets. |
| NFR-04 Maintainability | Linked issue/feature branch/PR, separate rules/UI, versioned migrations, API and setup documentation. |
| NFR-05 Testing | Passing helper, route ownership, persistence-failure, and core browser flow checks in the maintained suite; lint and production build green. |
| NFR-06 Deployment | Public app works; Actions deploy job depends on passing CI, runs only for trusted main changes, and records a successful deployment; live signed-in smoke test recorded. |

## 14. Design Models

The [diagram index](diagrams/README.md) links Use Case, Class, Checkout Sequence, Booking Sequence, Database ERD, and System Architecture, with PNG, SVG, and editable Draw.io files. [Discussion notes](diagrams/notes.md) explain their scope. Confirm whether lecture material requires any additional model before final submission.

The Use Case model has User as a shared role, with Guest and Customer specializations. Clerk is an external actor. The Class model is conceptual, not a claim that JavaScript class declarations exist. The ERD distinguishes SQL foreign keys from external identity links and static menu data.

## 15. Assumptions, Limits, and Open Decisions

- This is a course demo with sample menu/contact data. It does not take card payments or allocate actual restaurant tables.
- A pending booking is a request, not guaranteed capacity. An administrator confirmation interface is outside scope.
- Cart and planned favorites use this browser's storage; cross-device sync is not promised.
- Main POST /api/orders now requires an owner-scoped UUID retry key. The original normalized form must reuse the key; changed data creates a new attempt. Same-key replay returns 200, conflicting data 409. A unique SQL index and atomic batch enforce this; see [retry rules](order-retries.md).
- Use a real signed-in test account for production checks; do not put credentials or customer details in public evidence.
- Booking screens and six menu additions remain unintegrated in inspected main. Diet tags must be agreed from the sample data before that feature is implemented.
- The exact discussion slot and any extra lecture diagrams need team confirmation. The GitHub milestone date is not proof of the booked slot.
- The announcement recommends Student Developer Pack hosting resources. Record the actual hosting resource used and confirm course expectations; do not claim Pack benefits were used without evidence.

## 16. Delivery and Change Control

Each student must implement at least two real features with individual commits. Each feature uses its own branch and PR and merges only when finished. Update the issue, board status, tests, SRS, and diagrams when behavior changes. Do not copy another member's authorship.

Keep real Scrum summaries and milestone notes inside this repository. Record actual attendees, work, blockers, and decisions after meetings. The [Phase 2 checklist](checklist.md) tracks remaining delivery work; [work plan](plan.md) links owners and issues.
