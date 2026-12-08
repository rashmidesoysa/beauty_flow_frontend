import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

const auth = { isAuthenticated: false, loading: false, user: null };
vi.mock("../context/AuthContext", () => ({ useAuth: () => auth }));

const customer = { addToCart: vi.fn(), wishlistIds: [], toggleWishlist: vi.fn() };
vi.mock("../context/CustomerAuthContext", () => ({ useCustomerAuth: () => customer }));

import ProtectedRoute from "./ProtectedRoute";
import ProductCard from "./shop/ProductCard";
import { Pagination } from "./ui/Kit";

const renderGuarded = () =>
  render(
    <MemoryRouter initialEntries={["/admin"]}>
      <Routes>
        <Route path="/admin" element={<ProtectedRoute><p>secret dashboard</p></ProtectedRoute>} />
        <Route path="/admin/login" element={<p>login page</p>} />
      </Routes>
    </MemoryRouter>,
  );

describe("ProtectedRoute", () => {
  it("redirects anonymous users to the admin login", () => {
    Object.assign(auth, { isAuthenticated: false, user: null });
    renderGuarded();
    expect(screen.getByText("login page")).toBeInTheDocument();
  });
  it("redirects non-admin users", () => {
    Object.assign(auth, { isAuthenticated: true, user: { user_type: "C" } });
    renderGuarded();
    expect(screen.getByText("login page")).toBeInTheDocument();
  });
  it("renders the page for administrators", () => {
    Object.assign(auth, { isAuthenticated: true, user: { user_type: "A" } });
    renderGuarded();
    expect(screen.getByText("secret dashboard")).toBeInTheDocument();
  });
});

describe("ProductCard", () => {
  const product = { id: 7, item_name: "Velvet Lipstick", list_price: "1800.00", in_stock: true, brand_name: "Glow", category_name: "Lips" };

  it("shows product info and adds to cart", async () => {
    render(<MemoryRouter><ProductCard product={product} /></MemoryRouter>);
    expect(screen.getByText("Velvet Lipstick")).toBeInTheDocument();
    expect(screen.getByText("LKR 1,800.00")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /add to cart/i }));
    expect(customer.addToCart).toHaveBeenCalledWith(product, 1);
  });

  it("disables purchase when out of stock", () => {
    render(<MemoryRouter><ProductCard product={{ ...product, in_stock: false }} /></MemoryRouter>);
    expect(screen.getAllByText("Out of stock").length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: /out of stock/i })).toBeDisabled();
  });

  it("toggles the wishlist", async () => {
    render(<MemoryRouter><ProductCard product={product} /></MemoryRouter>);
    await userEvent.click(screen.getByRole("button", { name: "Add to wishlist" }));
    expect(customer.toggleWishlist).toHaveBeenCalledWith(product);
  });
});

describe("Pagination", () => {
  it("is hidden for a single page and pages forward/back", async () => {
    const { container, rerender } = render(<Pagination meta={{ current_page: 1, last_page: 1, total: 3 }} onPage={() => {}} />);
    expect(container).toBeEmptyDOMElement();
    const onPage = vi.fn();
    rerender(<Pagination meta={{ current_page: 2, last_page: 3, total: 30 }} onPage={onPage} />);
    await userEvent.click(screen.getByLabelText("Next page"));
    await userEvent.click(screen.getByLabelText("Previous page"));
    expect(onPage.mock.calls).toEqual([[3], [1]]);
  });
});
