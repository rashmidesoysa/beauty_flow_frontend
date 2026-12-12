import { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import toast from "react-hot-toast";
import { customerApi } from "../api/customer";
import { CUSTOMER_TOKEN_KEY, CUSTOMER_USER_KEY } from "../api/customerClient";
import { errorMessage } from "../utils/errors";

const CustomerAuthContext = createContext(null);
const CART_KEY = "customer_cart";
export const MAX_QTY_PER_LINE = 20;

export const useCustomerAuth = () => {
  const context = useContext(CustomerAuthContext);
  if (!context) throw new Error("useCustomerAuth must be used within CustomerAuthProvider");
  return context;
};

const readJson = (key, fallback) => {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "null");
    return value ?? fallback;
  } catch {
    localStorage.removeItem(key);
    return fallback;
  }
};

/** Only the fields the cart needs; prices are re-validated by the server at checkout. */
const toCartLine = (product, quantity) => ({
  id: product.id,
  item_name: product.item_name,
  item_code: product.item_code,
  list_price: product.list_price,
  image_url: product.image_url,
  available_qty: product.available_qty,
  quantity,
});

export const CustomerAuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => (localStorage.getItem(CUSTOMER_TOKEN_KEY) ? readJson(CUSTOMER_USER_KEY, null) : null));
  const [cart, setCart] = useState(() => readJson(CART_KEY, []));
  const [wishlistIds, setWishlistIds] = useState([]);

  useEffect(() => {
    if (cart.length) localStorage.setItem(CART_KEY, JSON.stringify(cart));
    else localStorage.removeItem(CART_KEY);
  }, [cart]);

  // Session expired anywhere in the app -> drop local state.
  useEffect(() => {
    const onExpired = () => {
      setUser(null);
      setWishlistIds([]);
      toast.error("Your session has expired. Please log in again.");
    };
    window.addEventListener("customer-session-expired", onExpired);
    return () => window.removeEventListener("customer-session-expired", onExpired);
  }, []);

  const refreshWishlist = useCallback(async () => {
    try {
      const { data } = await customerApi.getWishlist();
      setWishlistIds(data.data.map((i) => i.id));
    } catch {
      setWishlistIds([]);
    }
  }, []);

  useEffect(() => {
    if (user) refreshWishlist();
  }, [user, refreshWishlist]);

  const storeSession = (token, profile) => {
    localStorage.setItem(CUSTOMER_TOKEN_KEY, token);
    localStorage.setItem(CUSTOMER_USER_KEY, JSON.stringify(profile));
    setUser(profile);
  };

  const register = async (payload) => {
    try {
      const { data } = await customerApi.register(payload);
      storeSession(data.token, data.user);
      toast.success("Welcome to Beauty Flow! Please check your e-mail to verify your account.");
      return { success: true, user: data.user };
    } catch (error) {
      toast.error(errorMessage(error, "Registration failed"));
      return { success: false, errors: error.response?.data?.errors || {}, error: errorMessage(error) };
    }
  };

  const login = async (credentials) => {
    try {
      const { data } = await customerApi.login(credentials);
      storeSession(data.token, data.user);
      toast.success("Login successful!");
      const redirectTo = sessionStorage.getItem("redirectAfterLogin") || null;
      sessionStorage.removeItem("redirectAfterLogin");
      return { success: true, redirectTo };
    } catch (error) {
      const message = error.response?.status === 401 ? "Invalid email or password" : errorMessage(error, "Login failed");
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const updateUser = (profile) => {
    localStorage.setItem(CUSTOMER_USER_KEY, JSON.stringify(profile));
    setUser(profile);
  };

  const logout = async () => {
    try {
      if (localStorage.getItem(CUSTOMER_TOKEN_KEY)) await customerApi.logout();
    } catch {
      /* ignore */
    } finally {
      localStorage.removeItem(CUSTOMER_TOKEN_KEY);
      localStorage.removeItem(CUSTOMER_USER_KEY);
      setUser(null);
      setWishlistIds([]);
      toast.success("Logged out successfully");
    }
  };

  // ---------------- Cart (works for guests; login required at checkout) ----------------
  const maxFor = (line) => Math.min(MAX_QTY_PER_LINE, line.available_qty ?? MAX_QTY_PER_LINE);

  const addToCart = (product, quantity = 1) => {
    if (product.available_qty !== undefined && product.available_qty <= 0) {
      toast.error(`${product.item_name} is out of stock`);
      return false;
    }
    let capped = false;
    setCart((prev) => {
      const existing = prev.find((l) => l.id === product.id);
      const line = toCartLine(product, (existing?.quantity || 0) + quantity);
      const max = maxFor(line);
      if (line.quantity > max) {
        line.quantity = max;
        capped = true;
      }
      return existing ? prev.map((l) => (l.id === product.id ? line : l)) : [...prev, line];
    });
    if (capped) toast(`Only ${maxFor(product)} units of ${product.item_name} can be ordered.`, { icon: "ℹ️" });
    else toast.success(`${product.item_name} added to cart`);
    return true;
  };

  const removeFromCart = (productId) => setCart((prev) => prev.filter((l) => l.id !== productId));

  const updateCartQuantity = (productId, quantity) => {
    if (quantity <= 0) return removeFromCart(productId);
    setCart((prev) => prev.map((l) => (l.id === productId ? { ...l, quantity: Math.min(quantity, maxFor(l)) } : l)));
  };

  /** Apply server-side availability/prices to the cart lines. */
  const syncCartWithServer = (lines) => {
    setCart((prev) =>
      prev.map((l) => {
        const s = lines.find((x) => x.item_id === l.id);
        return s ? { ...l, list_price: s.unit_price, available_qty: s.available } : l;
      }),
    );
  };

  const clearCart = () => setCart([]);

  const cartCount = useMemo(() => cart.reduce((n, l) => n + l.quantity, 0), [cart]);
  const cartSubtotal = useMemo(() => cart.reduce((t, l) => t + Number(l.list_price || 0) * l.quantity, 0), [cart]);

  // ---------------- Wishlist ----------------
  const toggleWishlist = async (product) => {
    if (!user) {
      sessionStorage.setItem("redirectAfterLogin", window.location.pathname);
      toast("Please log in to use your wishlist", { icon: "💗" });
      return { requiresLogin: true };
    }
    const inList = wishlistIds.includes(product.id);
    try {
      if (inList) {
        await customerApi.removeFromWishlist(product.id);
        setWishlistIds((ids) => ids.filter((id) => id !== product.id));
        toast.success("Removed from wishlist");
      } else {
        await customerApi.addToWishlist(product.id);
        setWishlistIds((ids) => [...ids, product.id]);
        toast.success("Added to wishlist");
      }
    } catch (error) {
      toast.error(errorMessage(error));
    }
    return {};
  };

  return (
    <CustomerAuthContext.Provider
      value={{
        user,
        loading: false,
        isAuthenticated: !!user,
        register,
        login,
        logout,
        updateUser,
        cart,
        cartCount,
        cartSubtotal,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        syncCartWithServer,
        clearCart,
        // backwards-compatible helpers
        getCartTotal: () => cartSubtotal,
        getCartItemCount: () => cartCount,
        wishlistIds,
        toggleWishlist,
        refreshWishlist,
      }}
    >
      {children}
    </CustomerAuthContext.Provider>
  );
};
