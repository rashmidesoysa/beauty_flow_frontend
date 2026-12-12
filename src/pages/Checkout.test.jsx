import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("react-hot-toast", () => ({ default: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }) }));

const ctx = {
  cart: [{ id: 1, item_name: "Rose Serum", list_price: "2500.00", quantity: 2 }],
  user: { name: "Nimali Perera", customer: { phone: "", address: "", city: "", postal_code: "" } },
  clearCart: vi.fn(),
  syncCartWithServer: vi.fn(),
};
vi.mock("../context/CustomerAuthContext", () => ({ useCustomerAuth: () => ctx }));

const placeOrder = vi.fn();
// A rejecting vi.fn is reported as an unhandled rejection by Vitest 5, so failures use a plain function.
let placeImpl = null;
vi.mock("../api/customer", () => ({ customerApi: { placeOrder: (...a) => (placeImpl ? placeImpl(...a) : placeOrder(...a)) } }));
vi.mock("../api/shop", () => ({
  shopService: {
    validateCart: vi.fn().mockResolvedValue({ data: { data: { subtotal: 5000, shipping_fee: 350, total: 5350, lines: [], problems: [] } } }),
  },
}));

import Checkout from "./Checkout";

const renderCheckout = () =>
  render(
    <MemoryRouter initialEntries={["/checkout"]}>
      <Routes>
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/account/orders/:no" element={<p>order page</p>} />
        <Route path="/cart" element={<p>cart page</p>} />
      </Routes>
    </MemoryRouter>,
  );

describe("Checkout", () => {
  beforeEach(() => { placeOrder.mockReset(); placeImpl = null; });

  it("shows the server-validated total and COD as the payment method", async () => {
    renderCheckout();
    expect(await screen.findByText("LKR 5,350.00")).toBeInTheDocument();
    expect(screen.getByText("Cash on Delivery")).toBeInTheDocument();
  });

  it("validates required delivery details before calling the API", async () => {
    renderCheckout();
    await screen.findByText("LKR 5,350.00");
    await userEvent.click(screen.getByRole("button", { name: /place order/i }));
    expect(await screen.findByText("Enter a valid phone number.")).toBeInTheDocument();
    expect(screen.getByText("Delivery address is required.")).toBeInTheDocument();
    expect(placeOrder).not.toHaveBeenCalled();
  });

  it("places a COD order and opens the order page", async () => {
    placeOrder.mockResolvedValue({ data: { data: { order_number: "BF-261209-ABC123" } } });
    renderCheckout();
    await screen.findByText("LKR 5,350.00");
    await userEvent.type(screen.getByLabelText(/phone number/i), "0771234567");
    await userEvent.type(screen.getByLabelText(/street address/i), "12 Galle Road");
    await userEvent.type(screen.getByLabelText(/^city/i), "Colombo");
    await userEvent.click(screen.getByRole("button", { name: /place order/i }));

    await waitFor(() => expect(screen.getByText("order page")).toBeInTheDocument());
    expect(placeOrder).toHaveBeenCalledWith({
      items: [{ item_id: 1, quantity: 2 }],
      shipping: { name: "Nimali Perera", phone: "0771234567", address: "12 Galle Road", city: "Colombo", postal_code: "" },
      notes: null,
      payment_method: "COD",
    });
    expect(ctx.clearCart).toHaveBeenCalled();
  });

  it("blocks ordering until prices are confirmed and offers a retry", async () => {
    const { shopService } = await import("../api/shop");
    shopService.validateCart.mockImplementationOnce(() => new Promise((_, reject) => setTimeout(() => reject(new Error("offline")), 0)));
    renderCheckout();
    expect(await screen.findByText(/couldn't confirm prices and stock/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /place order/i })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("LKR 5,350.00")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /place order/i })).toBeEnabled();
  });

  it("sends the shopper back to the cart when stock changed", async () => {
    placeImpl = (async () => { throw ({ response: { status: 422, data: { message: "Some items in your cart are unavailable.", context: { problems: [{ item_id: 1, message: "Only 1 left" }] } } } }); });
    renderCheckout();
    await screen.findByText("LKR 5,350.00");
    await userEvent.type(screen.getByLabelText(/phone number/i), "0771234567");
    await userEvent.type(screen.getByLabelText(/street address/i), "12 Galle Road");
    await userEvent.type(screen.getByLabelText(/^city/i), "Colombo");
    await userEvent.click(screen.getByRole("button", { name: /place order/i }));
    expect(await screen.findByText("cart page")).toBeInTheDocument();
  });
});
