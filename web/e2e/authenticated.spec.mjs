import { test, expect } from "@playwright/test";
import { createClerkClient } from "@clerk/backend";
import { clerk, setupClerkTestingToken } from "@clerk/testing/playwright";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

test.describe.configure({ mode: "serial", timeout: 60000 });
test.use({ trace: "off" });
let client;
const users = [];

test.beforeAll(async () => {
  test.setTimeout(60000);
  if (!process.env.CLERK_SECRET_KEY?.startsWith("sk_test_")) {
    throw new Error("Authenticated local tests require the matching Clerk DEVELOPMENT secret key");
  }
  client = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY });
  process.env.CLERK_FAPI = Buffer.from(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY.replace(/^pk_test_/, ""), "base64")
    .toString("utf8").replace(/\$$/, "");
  process.env.CLERK_TESTING_TOKEN = (await client.testingTokens.createTestingToken()).token;
  for (const role of ["owner", "other"]) {
    users.push(await client.users.createUser({
      emailAddress: [`ot-${role}-${crypto.randomUUID().slice(0, 12)}+clerk_test@example.com`],
      username: `ot_${role}_${crypto.randomUUID().replaceAll("-", "").slice(0, 12)}`,
      skipPasswordRequirement: true,
      privateMetadata: { oliveTableE2E: true },
    }));
  }
});

test.afterAll(async () => {
  test.setTimeout(60000);
  try {
    if (users.length && users.every(user => /^user_[a-zA-Z0-9]+$/.test(user.id))) {
      const ids = users.map(user => `'${user.id}'`).join(",");
      execFileSync(process.execPath, [resolve("node_modules/wrangler/bin/wrangler.js"), "d1", "execute", "olive-table-db", "--local", "--yes", "--command",
        `DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE user_id IN (${ids})); DELETE FROM orders WHERE user_id IN (${ids}); DELETE FROM bookings WHERE user_id IN (${ids});`], { stdio: "pipe" });
    }
  } finally {
    for (const user of users) await client.users.deleteUser(user.id);
  }
});

async function signIn(page, user) {
  await setupClerkTestingToken({ page });
  await page.goto("/");
  await clerk.signIn({ page, emailAddress: user.emailAddresses[0].emailAddress });
  await expect(page.getByRole("link", { name: "My account", exact: true })).toBeVisible();
}

test("real signed-in checkout retries a lost reply and renders one saved order", async ({ page }) => {
  await signIn(page, users[0]);
  await page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Margherita Pizza" }) })
    .getByRole("button", { name: "Add to Cart" }).click();
  await page.goto("/checkout");
  await page.getByLabel("Full Name").fill("E2E Customer");
  await page.getByLabel("Phone Number").fill("01012345678");
  await page.getByLabel("Delivery Address").fill("Automated local test address");
  let lostReply = false;
  await page.route("**/api/orders", async route => {
    if (route.request().method() !== "POST") return route.continue();
    const response = await route.fetch();
    if (!lostReply) {
      expect(response.status()).toBe(201);
      lostReply = true;
      return route.abort("failed");
    }
    expect(response.status()).toBe(200);
    return route.fulfill({ response });
  });
  await page.getByRole("button", { name: "Place Order", exact: true }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Total: 150 EGP" })).toBeVisible();
  await page.getByRole("button", { name: "Place Order", exact: true }).click();
  await expect(page).toHaveURL(/\/orders$/);
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "Total: 150 EGP" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("article")).toHaveCount(1);
  await page.goto("/cart");
  await expect(page.getByText("Your cart is empty.", { exact: true })).toBeVisible();
});

test("real sessions isolate orders and bookings and allow only owner cancellation", async ({ browser }) => {
  const ownerContext = await browser.newContext();
  const otherContext = await browser.newContext();
  try {
    const owner = await ownerContext.newPage();
    const other = await otherContext.newPage();
    await signIn(owner, users[0]);
    await signIn(other, users[1]);
    const receipt = await owner.evaluate(async () => {
      const response = await fetch("/api/bookings", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerName: "E2E Customer", phone: "01012345678", bookingDate: "2099-01-15", bookingTime: "19:00", guests: 2 }) });
      return { status: response.status, body: await response.json() };
    });
    expect(receipt.status).toBe(201);
    const foreign = await other.evaluate(async id => {
      const orders = await (await fetch("/api/orders")).json();
      const bookings = await (await fetch("/api/bookings")).json();
      const response = await fetch(`/api/bookings/${id}`, { method: "PATCH" });
      return { orders: orders.orders.length, bookings: bookings.bookings.length, status: response.status };
    }, receipt.body.bookingId);
    expect(foreign).toEqual({ orders: 0, bookings: 0, status: 404 });
    const own = await owner.evaluate(async id => {
      const list = await (await fetch("/api/bookings")).json();
      const first = await fetch(`/api/bookings/${id}`, { method: "PATCH" });
      const again = await fetch(`/api/bookings/${id}`, { method: "PATCH" });
      const saved = await (await fetch("/api/bookings")).json();
      return { count: list.bookings.length, first: first.status, again: again.status, saved: saved.bookings[0].status };
    }, receipt.body.bookingId);
    expect(own).toEqual({ count: 1, first: 200, again: 404, saved: "cancelled" });
  } finally {
    await ownerContext.close();
    await otherContext.close();
  }
});
