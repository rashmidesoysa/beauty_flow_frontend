import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("react-hot-toast", () => {
  const toast = Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() });
  return { default: toast };
});
vi.mock("../api/customer", () => ({ customerApi: { getWishlist: vi.fn().mockResolvedValue({ data: { data: [] } }) } }));

import { CustomerAuthProvider, MAX_QTY_PER_LINE, useCustomerAuth } from "./CustomerAuthContext";

const wrapper = ({ children }) => <CustomerAuthProvider>{children}</CustomerAuthProvider>;
const product = (o = {}) => ({ id: 1, item_name: "Rose Serum", item_code: "IT1", list_price: "2500.00", image_url: null, available_qty: 5, ...o });

describe("cart", () => {
  it("adds items, merges repeat adds and computes totals", () => {
    const { result } = renderHook(() => useCustomerAuth(), { wrapper });
    act(() => result.current.addToCart(product(), 2));
    act(() => result.current.addToCart(product(), 1));
    expect(result.current.cart).toHaveLength(1);
    expect(result.current.cartCount).toBe(3);
    expect(result.current.cartSubtotal).toBe(7500);
  });

  it("never exceeds available stock or the per-line maximum", () => {
    const { result } = renderHook(() => useCustomerAuth(), { wrapper });
    act(() => result.current.addToCart(product(), 50));
    expect(result.current.cart[0].quantity).toBe(5);
    act(() => result.current.addToCart(product({ id: 2, available_qty: 999 }), 999));
    expect(result.current.cart[1].quantity).toBe(MAX_QTY_PER_LINE);
  });

  it("refuses out-of-stock products", () => {
    const { result } = renderHook(() => useCustomerAuth(), { wrapper });
    let ok;
    act(() => {
      ok = result.current.addToCart(product({ available_qty: 0 }));
    });
    expect(ok).toBe(false);
    expect(result.current.cart).toHaveLength(0);
  });

  it("updates, removes and clears lines; quantity 0 removes", () => {
    const { result } = renderHook(() => useCustomerAuth(), { wrapper });
    act(() => {
      result.current.addToCart(product(), 1);
      result.current.addToCart(product({ id: 2 }), 1);
    });
    act(() => result.current.updateCartQuantity(1, 4));
    expect(result.current.cart.find((l) => l.id === 1).quantity).toBe(4);
    act(() => result.current.updateCartQuantity(1, 0));
    expect(result.current.cart.map((l) => l.id)).toEqual([2]);
    act(() => result.current.clearCart());
    expect(result.current.cart).toEqual([]);
  });

  it("persists to localStorage and applies server prices", () => {
    const { result, unmount } = renderHook(() => useCustomerAuth(), { wrapper });
    act(() => result.current.addToCart(product(), 2));
    act(() => result.current.syncCartWithServer([{ item_id: 1, unit_price: 2000, available: 1 }]));
    expect(result.current.cart[0]).toMatchObject({ list_price: 2000, available_qty: 1 });
    unmount();
    const again = renderHook(() => useCustomerAuth(), { wrapper });
    expect(again.result.current.cart[0].id).toBe(1);
  });

  it("asks guests to log in before using the wishlist", async () => {
    const { result } = renderHook(() => useCustomerAuth(), { wrapper });
    let res;
    await act(async () => {
      res = await result.current.toggleWishlist(product());
    });
    expect(res).toEqual({ requiresLogin: true });
  });
});
