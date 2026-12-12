export const CUSTOMER = { email: "customer@beautyflow.test", password: "Customer123" };
export const ADMIN = { email: "admin@beautyflow.test", password: "Admin12345" };

export async function customerLogin(page) {
  await page.getByPlaceholder("Enter your email").fill(CUSTOMER.email);
  await page.getByPlaceholder("Enter your password").fill(CUSTOMER.password);
  await page.getByRole("button", { name: "Login" }).click();
  await page.waitForURL((u) => !u.pathname.includes("/customer/login"));
}

export async function adminLogin(page) {
  await page.goto("/admin/login");
  await page.getByPlaceholder("admin@beautyflow.com").fill(ADMIN.email);
  await page.getByPlaceholder("••••••").fill(ADMIN.password);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL("**/admin");
}

export async function onHand(page, itemName) {
  await page.goto("/admin/inventory");
  await page.getByLabel("Search items").fill(itemName);
  await page.getByRole("button", { name: "Search" }).click();
  const row = page.getByRole("row", { name: new RegExp(itemName) });
  await row.waitFor();
  return Number(await row.locator("td").nth(1).innerText());
}
