export function getCairoDateTime(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);

  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value])
  );

  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`;
}

export function validateBooking(data, now = new Date()) {
  if (!data || typeof data !== "object") {
    throw new Error("Invalid booking data");
  }

  const customerName =
    typeof data.customerName === "string"
      ? data.customerName.trim()
      : "";

  const phone =
    typeof data.phone === "string"
      ? data.phone.trim()
      : "";

  const bookingDate = data.bookingDate;
  const bookingTime = data.bookingTime;
  const guests = data.guests;

  const notes =
    typeof data.notes === "string"
      ? data.notes.trim()
      : "";

  if (customerName.length < 2 || customerName.length > 100) {
    throw new Error("Invalid customer name");
  }

  if (!/^\+?[0-9]{10,15}$/.test(phone)) {
    throw new Error("Invalid phone number");
  }

  if (
    typeof bookingDate !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(bookingDate)
  ) {
    throw new Error("Invalid booking date");
  }

  const date = new Date(`${bookingDate}T00:00:00Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== bookingDate
  ) {
    throw new Error("Invalid booking date");
  }

  if (
    typeof bookingTime !== "string" ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(bookingTime)
  ) {
    throw new Error("Invalid booking time");
  }

  if (
    `${bookingDate}T${bookingTime}` <= getCairoDateTime(now)
  ) {
    throw new Error("Booking must be in the future");
  }

  if (
    !Number.isSafeInteger(guests) ||
    guests < 1 ||
    guests > 20
  ) {
    throw new Error("Guests must be between 1 and 20");
  }

  if (notes.length > 500) {
    throw new Error("Notes are too long");
  }

  return {
    customerName,
    phone,
    bookingDate,
    bookingTime,
    guests,
    notes,
  };
}