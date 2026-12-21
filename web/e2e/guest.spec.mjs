import { test, expect } from "@playwright/test";

test("menu search combines with categories and shows the empty state", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Good food/ })).toBeVisible();
  const search = page.getByLabel("Search the menu");
  await search.fill("  PIZZA  ");
  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "Margherita Pizza" })).toBeVisible();
  await page.getByRole("button", { name: "Burgers", exact: true }).click();
  await expect(page.getByText("No matching dishes. Try another search.")).toBeVisible();
  await search.fill("");
  await expect(page.getByRole("article")).toHaveCount(2);
});

test("cart totals, quantity changes, reload, and removal work in the browser", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Margherita Pizza" }) })
    .getByRole("button", { name: "Add to Cart" }).click();
  await page.getByRole("link", { name: "Cart (1)", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Total: 150 EGP" })).toBeVisible();
  await page.getByRole("button", { name: "Increase Margherita Pizza quantity" }).click();
  await expect(page.getByRole("heading", { name: "Total: 300 EGP" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Total: 300 EGP" })).toBeVisible();
  await page.getByRole("button", { name: "Decrease Margherita Pizza quantity" }).click();
  await expect(page.getByRole("heading", { name: "Total: 150 EGP" })).toBeVisible();
  await page.getByRole("button", { name: "Remove", exact: true }).click();
  await expect(page.getByText("Your cart is empty.", { exact: true })).toBeVisible();
});

test("corrupt browser cart recovers without a crash", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("olive-table-cart", "{broken"));
  await page.goto("/cart");
  await expect(page.getByRole("heading", { name: "Shopping Cart" })).toBeVisible();
  await expect(page.getByText("Your cart is empty.", { exact: true })).toBeVisible();
});

test("mobile menu opens, follows Contact, and closes", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  await expect(page.getByRole("button", { name: "Close navigation menu" })).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Contact", exact: true }).click();
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.getByRole("button", { name: "Open navigation menu" })).toHaveAttribute("aria-expanded", "false");
});

test("signed-out account and order pages redirect and private APIs deny access", async ({ page, request }) => {
  for (const path of ["/account", "/orders"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/sign-in/);
  }
  for (const path of ["/api/orders", "/api/bookings"]) {
    const response = await request.get(path);
    expect(response.status()).toBe(401);
  }
});

test("checkout asks a signed-out guest to sign in", async ({ page }) => {
  await page.goto("/checkout");
  await expect(page.getByText("Please sign in to place your order.")).toBeVisible({ timeout: 30000 });
  await expect(page.getByRole("main").getByRole("link", { name: "Sign in", exact: true })).toHaveAttribute("href", /sign-in/);
});

test("health endpoint responds without authentication or private data", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ status: "ok" });
  expect(response.headers()["cache-control"]).toBe("no-store");
});
