import { execFileSync } from "node:child_process";
import path from "node:path";
import { E2E_ENV } from "../playwright.config.js";

/** Resets BEAUTYFLOW_E2E and loads the demo data. Refuses to run against any other database. */
export default async function globalSetup() {
  if (!/_E2E$/i.test(E2E_ENV.DB_DATABASE)) throw new Error(`Refusing to reset non-E2E database ${E2E_ENV.DB_DATABASE}`);
  const cwd = process.env.BF_BACKEND_DIR || path.resolve("../beauty_flow_backend_api");
  const env = { ...process.env, ...E2E_ENV };
  const run = (...args) => execFileSync("php", ["artisan", ...args], { cwd, env, stdio: "pipe" }).toString();

  const info = run("tinker", "--execute=echo DB::connection()->getDatabaseName();");
  if (!info.trim().endsWith(E2E_ENV.DB_DATABASE)) throw new Error(`Backend resolved database "${info.trim()}", expected ${E2E_ENV.DB_DATABASE}. Aborting.`);

  // Dropping tables can briefly fail while the API server holds a connection; retry once.
  try {
    run("migrate:fresh", "--force");
  } catch {
    await new Promise((r) => setTimeout(r, 2000));
    run("migrate:fresh", "--force");
  }
  run("db:seed", "--class=DemoDataSeeder", "--force");

  // Sanity check that the running API is serving the E2E data.
  const res = await fetch("http://127.0.0.1:8001/api/shop/items?search=Velvet");
  const body = await res.json();
  if (!body.data?.some((i) => i.item_name === "Velvet Matte Lipstick")) throw new Error("API is not serving the E2E database.");
}
