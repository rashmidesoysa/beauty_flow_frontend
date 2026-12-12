import { expect, test } from "@playwright/test";
import { adminLogin, customerLogin, onHand } from "./helpers";

test.describe.configure({ mode: "serial" });

const PRODUCT = "Velvet Matte Lipstick";
let orderNumber;
let stockBefore;

test("guests are sent to the right login pages", async ({ page }) => {
  await page.goto("/account/orders");
  await expect(page).toHaveURL(/\/customer\/login/);
  await page.goto("/admin/inventory");
  await expect(page).toHaveURL(/\/admin\/login/);
});

test("admin records the starting stock level", async ({ page }) => {
  await adminLogin(page);
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  stockBefore = await onHand(page, PRODUCT);
  expect(stockBefore).toBeGreaterThan(2);
});

test("customer finds a product, checks out with COD and sees the order", async ({ page }) => {
  await page.goto("/shop");
  await page.getByLabel("Search the shop").fill("Velvet");
  await page.getByLabel("Search the shop").press("Enter");
  const card = page.getByTestId("product-card").filter({ hasText: PRODUCT });
  await expect(card).toHaveCount(1);
  await card.getByRole("link", { name: PRODUCT }).click();

  await expect(page.getByTestId("stock-status")).toContainText("In stock");
  await page.getByRole("button", { name: "Increase quantity" }).click();
  await expect(page.getByTestId("qty")).toHaveText("2");
  await page.getByRole("button", { name: /add to cart/i }).click();
  await expect(page.getByTestId("cart-count")).toHaveText("2");

  await page.goto("/cart");
  await expect(page.getByTestId("cart-line")).toHaveCount(1);
  // 2 x 1,350 = 2,700 + 350 shipping (below free-shipping threshold)
  await expect(page.getByTestId("cart-total")).toHaveText("LKR 3,050.00");
  await page.getByRole("button", { name: "Proceed to Checkout" }).click();

  await expect(page).toHaveURL(/\/customer\/login/);
  await customerLogin(page);
  await expect(page).toHaveURL(/\/checkout/);

  // Delivery details are prefilled from the customer profile.
  await expect(page.getByLabel(/street address/i)).toHaveValue("25 Flower Road");
  await expect(page.getByTestId("checkout-total")).toHaveText("LKR 3,050.00");
  await page.getByRole("button", { name: /place order/i }).click();

  await expect(page).toHaveURL(/\/account\/orders\/BF-/);
  orderNumber = page.url().split("/").pop();
  await expect(page.getByText("Thank you! Your order has been placed.")).toBeVisible();
  await expect(page.getByTestId("order-status")).toHaveText("Pending");
  await expect(page.getByTestId("cart-count")).toHaveCount(0);
});

test("admin confirms the order and stock is deducted FEFO", async ({ page }) => {
  await adminLogin(page);
  await page.goto("/admin/orders?status=pending");
  await page.getByRole("link", { name: orderNumber }).click();
  await expect(page.getByTestId("admin-order-status")).toHaveText("Pending");

  await page.getByRole("button", { name: "Confirm order" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Confirm order" }).click();
  await expect(page.getByTestId("admin-order-status")).toHaveText("Confirmed");
  // Cost is captured from the batch at allocation time.
  await expect(page.getByRole("cell", { name: "LKR 700.00" })).toBeVisible();

  expect(await onHand(page, PRODUCT)).toBe(stockBefore - 2);
});

test("customer sees the confirmation in their order history", async ({ page }) => {
  await page.goto("/customer/login");
  await customerLogin(page);
  await page.goto("/account/orders");
  await expect(page.getByTestId("order-row").filter({ hasText: orderNumber })).toContainText("Confirmed");
  await page.getByRole("link", { name: orderNumber }).click();
  await expect(page.getByTestId("order-status")).toHaveText("Confirmed");
  // Business rule: customers may still cancel until the order goes into processing.
  await expect(page.getByRole("button", { name: "Cancel order" })).toBeVisible();
});

test("customer can cancel a pending order", async ({ page }) => {
  await page.goto("/customer/login");
  await customerLogin(page);
  await page.goto("/shop?search=Tinted");
  await page.getByTestId("product-card").filter({ hasText: "Tinted Lip Balm" }).getByRole("button", { name: /add to cart/i }).click();
  await page.goto("/checkout");
  await page.getByRole("button", { name: /place order/i }).click();
  await expect(page.getByTestId("order-status")).toHaveText("Pending");

  await page.getByRole("button", { name: "Cancel order" }).click();
  await page.getByLabel("Reason (optional)").fill("Ordered by mistake");
  await page.getByRole("dialog").getByRole("button", { name: "Cancel order" }).click();
  await expect(page.getByTestId("order-status")).toHaveText("Cancelled");
  await expect(page.getByText("Ordered by mistake").first()).toBeVisible();
});

test("admin posts a GRN and stock increases", async ({ page }) => {
  await adminLogin(page);
  const before = await onHand(page, PRODUCT);

  await page.goto("/admin/grn/new");
  await page.getByLabel("Supplier", { exact: false }).and(page.locator("select")).selectOption({ index: 1 });
  await page.getByLabel("Supplier invoice no.").fill("E2E-INV-1");
  const line = page.getByTestId("grn-line").first();
  const itemSelect = line.getByLabel("Item for line 1");
  const value = await itemSelect.locator("option", { hasText: PRODUCT }).getAttribute("value");
  await itemSelect.selectOption(value);
  await line.getByLabel("Batch number").fill("E2E-B1");
  const exp = new Date(Date.now() + 300 * 86400000).toISOString().slice(0, 10);
  await line.getByLabel("Expiry date").fill(exp);
  await line.getByLabel("Quantity received").fill("12");
  await line.getByLabel("Quantity rejected").fill("2");
  await page.getByRole("button", { name: "Post GRN" }).click();

  await expect(page).toHaveURL(/\/admin\/grn$/);
  await expect(page.getByRole("row", { name: /E2E-INV-1/ })).toBeVisible();
  expect(await onHand(page, PRODUCT)).toBe(before + 10);
});

test("reports show the confirmed sale", async ({ page }) => {
  await adminLogin(page);
  await page.goto("/admin/reports");
  await expect(page.getByRole("heading", { name: "Top selling items" })).toBeVisible();
  await expect(page.getByRole("cell", { name: PRODUCT })).toBeVisible();
});
