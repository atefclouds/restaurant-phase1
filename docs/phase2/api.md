# Olive Table — Phase 2 API Documentation

## Database

- Provider: Cloudflare D1
- Database: olive-table-db
- Binding: DB
- Authentication: Clerk
- Tables: orders, order_items, bookings
- Currency: EGP
- Booking timezone: Africa/Cairo

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/orders | Create an order |
| GET | /api/orders | Retrieve current user's orders |
| POST | /api/bookings | Create a booking |
| GET | /api/bookings | Retrieve current user's bookings |
| PATCH | /api/bookings/[id] | Cancel an eligible booking |

## Create Order

POST /api/orders

Request body:

```json
{
  "customerName": "Test Customer",
  "phone": "01012345678",
  "deliveryAddress": "Giza, Egypt",
  "items": [
    { "id": 1, "quantity": 2 }
  ]
}
```

Success response — HTTP 201:

```json
{
  "message": "Order placed successfully",
  "orderId": "generated-uuid",
  "totalAmount": 300,
  "status": "pending"
}
```

Prices are calculated on the server using the restaurant menu. Payment is cash on delivery.

## Retrieve Orders

GET /api/orders

Returns an object containing an orders array. Each order includes its stored fields and an items array.

## Create Booking

POST /api/bookings

Request body:

```json
{
  "customerName": "Test Customer",
  "phone": "01012345678",
  "bookingDate": "2027-01-15",
  "bookingTime": "19:00",
  "guests": 4,
  "notes": "Window table if available"
}
```

Success response — HTTP 201:

```json
{
  "message": "Booking created successfully",
  "bookingId": "generated-uuid",
  "status": "pending"
}
```

## Retrieve Bookings

GET /api/bookings

Response:

```json
{
  "bookings": []
}
```

Booking records contain the following fields:

- id
- user_id
- customer_name
- phone
- booking_date
- booking_time
- guests
- notes
- status
- created_at

## Cancel Booking

PATCH /api/bookings/[id]

Replace [id] with the booking ID. No request body is required.

Success response:

```json
{
  "message": "Booking cancelled successfully",
  "status": "cancelled"
}
```

## Validation Rules

- Authentication is required for all endpoints.
- Customer name: 2–100 characters.
- Phone number: 10–15 digits, with an optional leading plus sign.
- Delivery address: 5–500 characters.
- Order quantity: 1–99 per dish.
- Booking guests: 1–20.
- Booking date and time must be in the future.
- Booking notes: maximum 500 characters.
- Only future pending or confirmed bookings can be cancelled.
- Users can access only their own orders and bookings.

## HTTP Status Codes

| Code | Meaning |
|---|---|
| 200 | Successful retrieval or cancellation |
| 201 | Resource created |
| 400 | Invalid request data |
| 401 | Authentication required |
| 404 | Booking not found or cannot be cancelled |
| 500 | Internal server error |

## Frontend Integration

The booking form should send a POST request to /api/bookings.

The My Bookings page should retrieve records using GET /api/bookings and cancel eligible bookings using PATCH /api/bookings/[id].

Frontend requests should use the current Clerk session. User IDs must not be supplied as trusted request parameters.

## Implementation Status

Reviewed against main `4946017` on 21 December 2026. API routes and the D1 migration exist and are merged. Remote migration was reported in the implementation session; it was not rerun during the documentation review. The five maintained test files cover helpers, not complete route authorization or production integration. Signed-in live checks and maintained route/UI tests remain pending. Booking user interfaces are not yet integrated.

GET responses for private records use `Cache-Control: private, no-store`. A cancellation requires no body and checks record ID, session owner, eligible status, and future Cairo time in one SQL update. Zero changed rows returns 404.

Order creation currently has no server idempotency key. A successful request retried after a lost response can create another order. Do not treat the frontend submit guard as server retry protection.

Restaurant capacity and table availability management are outside the current implementation.
