import test from "node:test";
import assert from "node:assert/strict";
import {
  validateBooking,
  getCairoDateTime,
} from "../src/lib/bookings.mjs";

const now = new Date("2026-12-21T10:00:00Z");

function validBooking() {
  return {
    customerName: "Ahmed Ali",
    phone: "01012345678",
    bookingDate: "2027-01-15",
    bookingTime: "19:00",
    guests: 4,
    notes: "Window table",
  };
}

test("Accept a valid booking", () => {
  const booking = validateBooking(validBooking(), now);

  assert.equal(booking.guests, 4);
  assert.equal(booking.bookingDate, "2027-01-15");
  assert.equal(booking.bookingTime, "19:00");
});

test("Use Cairo timezone", () => {
  assert.equal(
    getCairoDateTime(now),
    "2026-12-21T12:00"
  );
});

test("Reject past booking date", () => {
  const data = validBooking();
  data.bookingDate = "2026-12-20";

  assert.throws(
    () => validateBooking(data, now),
    /Booking must be in the future/
  );
});

test("Reject past booking time today", () => {
  const data = validBooking();
  data.bookingDate = "2026-12-21";
  data.bookingTime = "11:00";

  assert.throws(
    () => validateBooking(data, now),
    /Booking must be in the future/
  );
});

test("Reject current booking time", () => {
  const data = validBooking();
  data.bookingDate = "2026-12-21";
  data.bookingTime = "12:00";

  assert.throws(
    () => validateBooking(data, now),
    /Booking must be in the future/
  );
});

test("Accept future booking time today", () => {
  const data = validBooking();
  data.bookingDate = "2026-12-21";
  data.bookingTime = "18:00";

  assert.equal(
    validateBooking(data, now).bookingTime,
    "18:00"
  );
});

test("Reject invalid calendar date", () => {
  const data = validBooking();
  data.bookingDate = "2027-02-30";

  assert.throws(
    () => validateBooking(data, now),
    /Invalid booking date/
  );
});

test("Reject invalid booking time", () => {
  const data = validBooking();
  data.bookingTime = "25:00";

  assert.throws(
    () => validateBooking(data, now),
    /Invalid booking time/
  );
});

for (const guests of [0, -1, 21, 2.5, "4", null]) {
  test(`Reject invalid guest count: ${guests}`, () => {
    const data = validBooking();
    data.guests = guests;

    assert.throws(
      () => validateBooking(data, now),
      /Guests must be between 1 and 20/
    );
  });
}

test("Accept maximum guest count", () => {
  const data = validBooking();
  data.guests = 20;

  assert.equal(validateBooking(data, now).guests, 20);
});

test("Reject invalid customer name", () => {
  const data = validBooking();
  data.customerName = "";

  assert.throws(
    () => validateBooking(data, now),
    /Invalid customer name/
  );
});

test("Reject invalid phone number", () => {
  const data = validBooking();
  data.phone = "abc";

  assert.throws(
    () => validateBooking(data, now),
    /Invalid phone number/
  );
});

test("Reject excessively long notes", () => {
  const data = validBooking();
  data.notes = "a".repeat(501);

  assert.throws(
    () => validateBooking(data, now),
    /Notes are too long/
  );
});

test("Accept booking without notes", () => {
  const data = validBooking();
  delete data.notes;

  assert.equal(validateBooking(data, now).notes, "");
});

test("Reject missing booking data", () => {
  assert.throws(
    () => validateBooking(null, now),
    /Invalid booking data/
  );
});