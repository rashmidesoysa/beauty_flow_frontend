import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaTrash, FaShoppingBag, FaExclamationTriangle } from "react-icons/fa";
import { useCustomerAuth } from "../context/CustomerAuthContext";
import { shopService } from "../api/shop";
import { getImageUrl } from "../utils/helpers";
import { formatMoney } from "../utils/format";

export default function Cart() {
  const { cart, removeFromCart, updateCartQuantity, syncCartWithServer, isAuthenticated } = useCustomerAuth();
  const [quote, setQuote] = useState(null);
  const [checking, setChecking] = useState(false);
  const navigate = useNavigate();
  const cartKey = cart.map((l) => `${l.id}:${l.quantity}`).join(",");

  // Re-validate prices and stock with the server whenever the cart changes.
  useEffect(() => {
    if (!cart.length) {
      setQuote(null);
      return;
    }
    let cancelled = false;
    setChecking(true);
    const timer = setTimeout(() => {
      shopService
        .validateCart(cart.map((l) => ({ item_id: l.id, quantity: l.quantity })))
        .then(({ data }) => {
          if (cancelled) return;
          setQuote(data.data);
          syncCartWithServer(data.data.lines);
        })
        .catch(() => !cancelled && setQuote(null))
        .finally(() => !cancelled && setChecking(false));
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartKey]);

  const problemFor = (id) => quote?.problems?.find((p) => p.item_id === id);
  const subtotal = quote?.subtotal ?? cart.reduce((t, l) => t + Number(l.list_price) * l.quantity, 0);
  const shipping = quote?.shipping_fee ?? 0;
  const total = quote?.total ?? subtotal;
  const hasProblems = (quote?.problems?.length || 0) > 0;

  const proceed = () => {
    if (!isAuthenticated) {
      sessionStorage.setItem("redirectAfterLogin", "/checkout");
      navigate("/customer/login", { state: { from: { pathname: "/checkout" } } });
      return;
    }
    navigate("/checkout");
  };

  return (
    <div className="pt-24 pb-16 bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Shopping Cart</h1>

        {cart.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-lg">
            <FaShoppingBag className="text-gray-400 text-6xl mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-gray-700 mb-2">Your cart is empty</h2>
            <p className="text-gray-500 mb-6">Looks like you haven't added any items yet</p>
            <Link to="/shop" className="inline-block bg-pink-600 text-white px-6 py-3 rounded-lg hover:bg-pink-700">Continue Shopping</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="hidden md:grid grid-cols-12 gap-4 p-4 bg-gray-50 font-semibold text-gray-700 text-sm">
                <div className="col-span-6">Product</div>
                <div className="col-span-2 text-center">Price</div>
                <div className="col-span-2 text-center">Quantity</div>
                <div className="col-span-2 text-center">Total</div>
              </div>
              {cart.map((item) => {
                const problem = problemFor(item.id);
                const img = getImageUrl(item.image_url);
                return (
                  <div key={item.id} className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 border-t items-center" data-testid="cart-line">
                    <div className="md:col-span-6 flex gap-4">
                      {img ? <img src={img} alt={item.item_name} className="w-20 h-20 object-cover rounded" /> : <div className="w-20 h-20 rounded bg-pink-50" />}
                      <div>
                        <Link to={`/product/${item.id}`} className="font-semibold text-gray-800 hover:text-pink-600">{item.item_name}</Link>
                        {problem && (
                          <p className="text-xs text-red-600 mt-1 flex items-center gap-1" role="alert"><FaExclamationTriangle /> {problem.message}</p>
                        )}
                        <button onClick={() => removeFromCart(item.id)} className="text-red-500 text-sm mt-1 flex items-center gap-1"><FaTrash size={12} /> Remove</button>
                      </div>
                    </div>
                    <div className="md:col-span-2 text-center text-gray-600">{formatMoney(item.list_price)}</div>
                    <div className="md:col-span-2 flex items-center justify-center gap-2">
                      <button onClick={() => updateCartQuantity(item.id, item.quantity - 1)} className="w-8 h-8 border rounded hover:bg-gray-50" aria-label={`Decrease ${item.item_name}`}>-</button>
                      <span className="w-8 text-center" data-testid="line-qty">{item.quantity}</span>
                      <button onClick={() => updateCartQuantity(item.id, item.quantity + 1)} className="w-8 h-8 border rounded hover:bg-gray-50" aria-label={`Increase ${item.item_name}`}>+</button>
                    </div>
                    <div className="md:col-span-2 text-center font-semibold text-gray-800">{formatMoney(Number(item.list_price) * item.quantity)}</div>
                  </div>
                );
              })}
            </div>

            <div>
              <div className="bg-white rounded-lg shadow-sm p-6 sticky top-24">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Order Summary</h2>
                <dl className="space-y-3 mb-4">
                  <div className="flex justify-between"><dt className="text-gray-600">Subtotal</dt><dd>{formatMoney(subtotal)}</dd></div>
                  <div className="flex justify-between"><dt className="text-gray-600">Shipping</dt><dd>{shipping === 0 && quote ? "Free" : formatMoney(shipping)}</dd></div>
                  {quote && shipping > 0 && (
                    <p className="text-xs text-gray-500">Free shipping on orders over {formatMoney(quote.free_shipping_threshold)}</p>
                  )}
                  <div className="border-t pt-3 flex justify-between font-semibold text-lg"><dt>Total</dt><dd className="text-pink-600" data-testid="cart-total">{formatMoney(total)}</dd></div>
                </dl>
                <button onClick={proceed} disabled={hasProblems || checking} className="w-full bg-pink-600 text-white py-3 rounded-lg font-semibold hover:bg-pink-700 transition disabled:bg-gray-300">
                  {checking ? "Checking availability…" : hasProblems ? "Fix cart issues to continue" : "Proceed to Checkout"}
                </button>
                <Link to="/shop" className="block text-center text-pink-600 mt-4 hover:underline">Continue Shopping</Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
