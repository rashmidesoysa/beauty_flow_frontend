import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaTrash, FaShoppingBag, FaExclamationTriangle, FaTruck, FaArrowLeft, FaMoneyBillWave, FaLeaf, FaLock } from "react-icons/fa";
import { PageHero, CheckoutSteps, Thumb, pillPrimary } from "../components/store/StoreUI";
import { useCustomerAuth } from "../context/CustomerAuthContext";
import { shopService } from "../api/shop";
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

  const freeAt = quote?.free_shipping_threshold;
  const toFree = freeAt ? Math.max(0, Number(freeAt) - subtotal) : null;

  return (
    <div className="bg-cream min-h-screen pb-20">
      <PageHero eyebrow="Your bag" title="Shopping Cart" subtitle={cart.length ? `${cart.length} product${cart.length > 1 ? "s" : ""} ready for checkout` : "Your bag is waiting to be filled"} crumbs={[{ label: "Shop", to: "/shop" }, { label: "Cart" }]} compact>
        {cart.length > 0 && <CheckoutSteps current={0} />}
      </PageHero>

      <div className="container mx-auto px-4 mt-4">
        {cart.length === 0 ? (
          <div className="text-center py-20 px-6 bg-white rounded-[2rem] shadow-soft border border-gray-100 max-w-2xl mx-auto">
            <span className="mx-auto mb-5 w-20 h-20 rounded-full bg-blush flex items-center justify-center"><FaShoppingBag className="text-pink-400 text-3xl" /></span>
            <h2 className="text-3xl font-semibold text-ink mb-2">Your cart is empty</h2>
            <p className="text-gray-500 mb-8 font-light">Looks like you haven't added any items yet</p>
            <Link to="/shop" className={pillPrimary}>Continue Shopping</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2 space-y-4">
              {toFree !== null && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-soft px-5 py-4">
                  <p className="text-sm text-gray-700 flex items-center gap-2">
                    <FaTruck className="text-pink-500" />
                    {toFree > 0 ? <>Add <strong className="font-medium">{formatMoney(toFree)}</strong> more for free delivery</> : "You've unlocked free delivery"}
                  </p>
                  <div className="mt-3 h-1.5 rounded-full bg-blush overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-pink-400 to-purple-600 transition-all" style={{ width: `${Math.min(100, (subtotal / Number(freeAt)) * 100)}%` }} />
                  </div>
                </div>
              )}

              <div className="bg-white rounded-[1.75rem] shadow-soft border border-gray-100 overflow-hidden">
                <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-4 bg-blush/50 text-[11px] uppercase tracking-[0.18em] text-gray-600">
                  <div className="col-span-6">Product</div>
                  <div className="col-span-2 text-center">Price</div>
                  <div className="col-span-2 text-center">Quantity</div>
                  <div className="col-span-2 text-right">Total</div>
                </div>
                {cart.map((item) => {
                  const problem = problemFor(item.id);
                  return (
                    <div key={item.id} className="grid grid-cols-[auto_1fr] md:grid-cols-12 gap-x-4 gap-y-3 px-5 md:px-6 py-5 border-t first:border-t-0 md:first:border-t items-center" data-testid="cart-line">
                      <div className="contents md:col-span-6 md:flex md:gap-4 md:items-center">
                        <Link to={`/product/${item.id}`} className="row-span-2 md:row-span-1"><Thumb src={item.image_url} name={item.item_name} /></Link>
                        <div className="min-w-0">
                          <Link to={`/product/${item.id}`} className="font-display text-xl font-semibold text-gray-900 hover:text-pink-700 leading-snug">{item.item_name}</Link>
                          <p className="text-sm text-gray-500 md:hidden mt-0.5">{formatMoney(item.list_price)}</p>
                          {problem && (
                            <p className="text-xs text-red-600 mt-1 flex items-center gap-1" role="alert"><FaExclamationTriangle /> {problem.message}</p>
                          )}
                          <button onClick={() => removeFromCart(item.id)} className="text-gray-500 hover:text-red-600 text-xs uppercase tracking-[0.14em] mt-2 flex items-center gap-1.5 transition"><FaTrash size={10} /> Remove</button>
                        </div>
                      </div>
                      <div className="hidden md:block md:col-span-2 text-center text-gray-600">{formatMoney(item.list_price)}</div>
                      <div className="col-start-2 md:col-start-auto md:col-span-2 flex items-center justify-between md:justify-center gap-3">
                        <div className="flex items-center bg-cream border border-gray-200 rounded-full">
                          <button onClick={() => updateCartQuantity(item.id, item.quantity - 1)} className="w-9 h-9 rounded-full hover:bg-blush transition" aria-label={`Decrease ${item.item_name}`}>−</button>
                          <span className="w-7 text-center text-sm" data-testid="line-qty">{item.quantity}</span>
                          <button onClick={() => updateCartQuantity(item.id, item.quantity + 1)} className="w-9 h-9 rounded-full hover:bg-blush transition" aria-label={`Increase ${item.item_name}`}>+</button>
                        </div>
                        <span className="md:hidden font-medium text-gray-900">{formatMoney(Number(item.list_price) * item.quantity)}</span>
                      </div>
                      <div className="hidden md:block md:col-span-2 text-right font-medium text-gray-900">{formatMoney(Number(item.list_price) * item.quantity)}</div>
                    </div>
                  );
                })}
              </div>
              <Link to="/shop" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-gray-600 hover:text-pink-700"><FaArrowLeft size={10} /> Continue Shopping</Link>
            </div>

            <aside className="bg-white rounded-[1.75rem] shadow-soft border border-gray-100 p-6 md:p-7 lg:sticky lg:top-32">
              <h2 className="font-display text-2xl font-semibold text-ink mb-5">Order Summary</h2>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between"><dt className="text-gray-600">Subtotal</dt><dd>{formatMoney(subtotal)}</dd></div>
                <div className="flex justify-between"><dt className="text-gray-600">Shipping</dt><dd>{!quote ? "Calculated at checkout" : shipping === 0 ? "Free" : formatMoney(shipping)}</dd></div>
                <div className="border-t pt-4 mt-2 flex justify-between items-baseline"><dt className="font-medium text-gray-900">Total</dt><dd className="font-display text-3xl font-semibold text-ink" data-testid="cart-total">{formatMoney(total)}</dd></div>
              </dl>
              <button onClick={proceed} disabled={hasProblems || checking} className={`${pillPrimary} w-full mt-6 py-4`}>
                {checking ? "Checking availability…" : hasProblems ? "Fix cart issues to continue" : "Proceed to Checkout"}
              </button>
              <ul className="mt-6 space-y-2.5 text-xs text-gray-500">
                <li className="flex items-center gap-2"><FaMoneyBillWave className="text-pink-500" /> Cash on delivery, pay when it arrives</li>
                <li className="flex items-center gap-2"><FaLeaf className="text-pink-500" /> Freshest batches ship first</li>
                <li className="flex items-center gap-2"><FaLock className="text-pink-500" /> Prices and stock checked live</li>
              </ul>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
