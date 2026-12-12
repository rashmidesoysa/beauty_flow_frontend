import { describe, expect, it } from "vitest";
import { formatMoney, formatDate, humanize } from "./format";
import { errorMessage, fieldErrors } from "./errors";
import { localIso, validateGrn, validateShipping } from "./validation";

describe("format helpers", () => {
  it("formats money with currency and two decimals", () => {
    expect(formatMoney(1234.5)).toBe("LKR 1,234.50");
    expect(formatMoney(null)).toBe("LKR 0.00");
  });
  it("formats dates and handles empty values", () => {
    expect(formatDate(null)).toBe("—");
    expect(formatDate("not-a-date")).toBe("—");
    expect(formatDate("2026-12-01")).toMatch(/Dec 2026/);
  });
  it("humanizes enum values", () => {
    expect(humanize("LOW_STOCK")).toBe("Low Stock");
    expect(humanize("pending")).toBe("Pending");
  });
});

describe("error helpers", () => {
  it("returns the first validation message for 422", () => {
    const err = { response: { status: 422, data: { message: "Validation Error", errors: { email: ["Email already exists."] } } } };
    expect(errorMessage(err)).toBe("Email already exists.");
    expect(fieldErrors(err)).toEqual({ email: "Email already exists." });
  });
  it("explains network and rate-limit failures", () => {
    expect(errorMessage({ request: {} })).toMatch(/Cannot reach the server/);
    expect(errorMessage({ response: { status: 429, data: {} } })).toMatch(/Too many attempts/);
    expect(errorMessage({ response: { status: 500, data: { message: "Boom" } } })).toBe("Boom");
  });
});

describe("validateShipping", () => {
  const ok = { name: "Nimali Perera", phone: "0771234567", address: "12 Galle Rd", city: "Colombo" };
  it("accepts a complete address", () => {
    expect(validateShipping(ok)).toEqual({});
  });
  it("flags missing fields and bad phone numbers", () => {
    const e = validateShipping({ name: " ", phone: "12ab", address: "", city: "" });
    expect(Object.keys(e).sort()).toEqual(["address", "city", "name", "phone"]);
  });
});

describe("validateGrn", () => {
  const future = localIso(new Date(Date.now() + 90 * 86400000));
  const items = { 1: { id: 1, track_expiry: true }, 2: { id: 2, track_expiry: false } };
  const header = { supplier_id: "3", received_date: localIso() };
  const line = (o = {}) => ({ item_id: "1", batch_number: "B1", expiry_date: future, qty_received: "10", qty_rejected: "0", unit_cost: "100", ...o });

  it("accepts a valid GRN", () => {
    expect(validateGrn(header, [line()], items)).toEqual({});
  });
  it("requires expiry only for expiry-tracked items", () => {
    expect(validateGrn(header, [line({ expiry_date: "" })], items)).toHaveProperty("items.0.expiry_date");
    expect(validateGrn(header, [line({ item_id: "2", expiry_date: "" })], items)).toEqual({});
  });
  it("rejects duplicates, bad quantities and future receipt dates", () => {
    const e = validateGrn({ supplier_id: "", received_date: future }, [line(), line({ qty_rejected: "11" }), line({ item_id: "2", qty_received: "0" })], items);
    expect(e.supplier_id).toBeDefined();
    expect(e.received_date).toMatch(/future/);
    expect(e["items.1.item_id"]).toMatch(/already/);
    expect(e["items.1.qty_rejected"]).toBeDefined();
    expect(e["items.2.qty_received"]).toBeDefined();
  });
});
