import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FaMoneyBillWave, FaLock } from "react-icons/fa";
import { useCustomerAuth } from "../context/CustomerAuthContext";
import { customerApi } from "../api/customer";
import { shopService } from "../api/shop";
import { formatMoney } from "../utils/format";
import { validateShipping } from "../utils/validation";
import { errorMessage, fieldErrors } from "../utils/errors";
import { Field, inputClass } from "../components/ui/Kit";

export default function Checkout() {
  const { cart, user, clearCart, syncCartWithServer } = useCustomerAuth();
  const navigate = useNavigate();
  const c = user?.customer || {};
  const [form, setForm] = useState({
    name: user?.name || "",
    phone: c.phone || "",
    address: c.address || "",
    city: c.city || "",
    postal_code: c.postal_code || "",
    notes: "",
  });
  const [errors, setErrors] = useState({});
  const [quote, setQuote] = useState(null);
  const [quoteFailed, setQuoteFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [placing, setPlacing] = useState(false);

  // The server quote (prices, shipping, stock) is required before an order can be placed.
  useEffect(() => {
    if (!cart.length) return;
    let alive = true;
    shopService
      .validateCart(cart.map((l) => ({ item_id: l.id, quantity: l.quantity })))
      .then(({ data }) => {
        if (!alive) return;
        setQuote(data.data);
        setQuoteFailed(false);
        syncCartWithServer(data.data.lines);
      })
      .catch(() => alive && setQuoteFailed(true));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  if (!cart.length && !placing) return <Navigate to="/cart" replace />;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const v = validateShipping(form);
    setErrors(v);
    if (Object.keys(v).length) return;

    setPlacing(true);
    try {
      const { notes, ...shipping } = form;
      const { data } = await customerApi.placeOrder({
        items: cart.map((l) => ({ item_id: l.id, quantity: l.quantity })),
        shipping,
        notes: notes || null,
        payment_method: "COD",
      });
      clearCart();
      toast.success("Order placed! We've e-mailed your confirmation.");
      navigate(`/account/orders/${data.data.order_number}`, { replace: true, state: { justPlaced: true } });
    } catch (error) {
      const problems = error.response?.data?.context?.problems;
      if (problems?.length) {
        toast.error(problems[0].message);
        navigate("/cart");
      } else {
        const fe = fieldErrors(error);
        setErrors(Object.fromEntries(Object.entries(fe).map(([k, v]) => [k.replace("shipping.", ""), v])));
        toast.error(errorMessage(error, "Could not place your order."));
      }
      setPlacing(false);
    }
  };

  const subtotal = quote?.subtotal ?? cart.reduce((t, l) => t + Number(l.list_price) * l.quantity, 0);
  const shipping = quote?.shipping_fee ?? 0;
  const total = quote?.total ?? subtotal;

  return (
    <div className="pt-36 pb-20 bg-cream min-h-screen">
      <div className="container mx-auto px-4">
        <h1 className="text-5xl font-semibold text-ink mb-10">Checkout</h1>
        <form onSubmit={submit} noValidate className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-soft border border-gray-100 p-6 space-y-4">
            <h2 className="text-2xl font-semibold text-ink">Delivery details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Full name" htmlFor="name" error={errors.name} required>
                <input id="name" className={inputClass} value={form.name} onChange={set("name")} autoComplete="name" />
              </Field>
              <Field label="Phone number" htmlFor="phone" error={errors.phone} required>
                <input id="phone" className={inputClass} value={form.phone} onChange={set("phone")} autoComplete="tel" placeholder="07X XXX XXXX" />
              </Field>
            </div>
            <Field label="Street address" htmlFor="address" error={errors.address} required>
              <input id="address" className={inputClass} value={form.address} onChange={set("address")} autoComplete="street-address" />
            </Field>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="City" htmlFor="city" error={errors.city} required>
                <input id="city" className={inputClass} value={form.city} onChange={set("city")} autoComplete="address-level2" />
              </Field>
              <Field label="Postal code" htmlFor="postal_code" error={errors.postal_code}>
                <input id="postal_code" className={inputClass} value={form.postal_code} onChange={set("postal_code")} autoComplete="postal-code" />
              </Field>
            </div>
            <Field label="Order notes (optional)" htmlFor="notes">
              <textarea id="notes" rows={2} maxLength={500} className={inputClass} value={form.notes} onChange={set("notes")} placeholder="e.g. call before delivery" />
            </Field>

            <h2 className="text-2xl font-semibold text-ink pt-2">Payment method</h2>
            <div className="flex items-center gap-3 border border-pink-300 bg-blush/70 rounded-2xl p-4">
              <FaMoneyBillWave className="text-pink-600 text-xl" />
              <div>
                <p className="font-semibold text-gray-800">Cash on Delivery</p>
                <p className="text-sm text-gray-600">Pay in cash when your order arrives.</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-soft border border-gray-100 p-6 h-fit">
            <h2 className="text-2xl font-semibold text-ink mb-4">Order summary</h2>
            <ul className="space-y-2 text-sm">
              {cart.map((l) => (
                <li key={l.id} className="flex justify-between gap-2">
                  <span className="text-gray-700">{l.item_name} × {l.quantity}</span>
                  <span>{formatMoney(Number(l.list_price) * l.quantity)}</span>
                </li>
              ))}
            </ul>
            <hr className="my-4 border-gray-100" />
            <div className="flex justify-between mb-2"><span>Subtotal</span><span>{formatMoney(subtotal)}</span></div>
            <div className="flex justify-between mb-2"><span>Shipping</span><span>{!quote ? "…" : shipping === 0 ? "Free" : formatMoney(shipping)}</span></div>
            <div className="flex justify-between font-bold text-lg mt-3"><span>Total payable</span><span className="text-ink" data-testid="checkout-total">{formatMoney(total)}</span></div>
            {quote?.problems?.length > 0 && (
              <p className="mt-4 text-sm text-red-600" role="alert">
                {quote.problems[0].message} <Link to="/cart" className="underline font-semibold">Review your cart</Link>
              </p>
            )}
            {quoteFailed && (
              <p className="mt-4 text-sm text-red-600" role="alert">
                We couldn't confirm prices and stock.{" "}
                <button type="button" className="underline font-semibold" onClick={() => { setQuoteFailed(false); setAttempt((n) => n + 1); }}>Try again</button>
              </p>
            )}
            <button type="submit" disabled={placing || !quote || quote.problems?.length > 0} className="mt-6 w-full bg-ink text-white py-4 rounded-full text-sm uppercase tracking-[0.18em] shadow-soft hover:bg-purple-800 disabled:bg-gray-300 flex items-center justify-center gap-2">
              <FaLock size={14} /> {placing ? "Placing order…" : !quote && !quoteFailed ? "Checking availability…" : "Place order"}
            </button>
            <Link to="/cart" className="block text-pink-600 text-sm mt-4 hover:underline">← Back to cart</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
