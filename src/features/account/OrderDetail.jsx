import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { FaCheckCircle } from "react-icons/fa";
import { customerApi } from "../../api/customer";
import { formatDate, formatMoney, humanize } from "../../utils/format";
import { errorMessage } from "../../utils/errors";
import { Thumb } from "../../components/store/StoreUI";
import { Modal, OrderStatusBadge, Spinner, btnSecondary, inputClass } from "../../components/ui/Kit";

const STEPS = ["pending", "confirmed", "processing", "shipped", "delivered"];

export default function OrderDetail() {
  const { orderNumber } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    customerApi
      .getOrder(orderNumber)
      .then(({ data }) => setOrder(data.data))
      .catch((e) => setError(e.response?.status === 404 ? "We couldn't find that order." : errorMessage(e)));
  }, [orderNumber]);

  useEffect(load, [load]);

  const cancel = async () => {
    setBusy(true);
    try {
      const { data } = await customerApi.cancelOrder(orderNumber, reason || null);
      setOrder(data.data);
      setCancelOpen(false);
      toast.success("Your order has been cancelled.");
    } catch (e) {
      toast.error(errorMessage(e, "This order can no longer be cancelled."));
      load();
    } finally {
      setBusy(false);
    }
  };

  if (error) return <p className="text-red-600" role="alert">{error} <Link className="underline" to="/account/orders">Back to orders</Link></p>;
  if (!order) return <Spinner />;

  const stepIndex = STEPS.indexOf(order.status);
  const terminal = ["cancelled", "returned"].includes(order.status);

  return (
    <div className="space-y-6">
      {location.state?.justPlaced && (
        <div className="bg-gradient-to-r from-emerald-50 to-blush border border-emerald-200 text-emerald-800 rounded-2xl p-5 flex items-center gap-3" role="status">
          <FaCheckCircle /> Thank you! Your order has been placed. Pay {formatMoney(order.total)} in cash on delivery.
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/account/orders" className="text-[11px] uppercase tracking-[0.18em] text-gray-500 hover:text-pink-700">← All orders</Link>
          <h1 className="text-3xl md:text-4xl font-semibold text-ink mt-2 break-all">Order {order.order_number}</h1>
          <p className="text-sm text-gray-500 mt-1">Placed {formatDate(order.created_at, true)}</p>
        </div>
        <div className="flex items-center gap-3">
          <span data-testid="order-status"><OrderStatusBadge status={order.status} /></span>
          {order.can_cancel && <button className={btnSecondary} onClick={() => setCancelOpen(true)}>Cancel order</button>}
        </div>
      </div>

      {!terminal ? (
        <ol className="bg-white rounded-[1.75rem] shadow-soft border border-gray-100 p-5 md:p-7 grid grid-cols-5 gap-1 text-center text-[10px] md:text-xs" aria-label="Order progress">
          {STEPS.map((s, i) => (
            <li key={s} className="relative flex flex-col items-center gap-2">
              {i > 0 && <span className={`absolute top-4 right-1/2 w-full h-px -z-0 ${i <= stepIndex ? "bg-pink-400" : "bg-gray-200"}`} aria-hidden />}
              <span className={`relative w-8 h-8 rounded-full flex items-center justify-center text-xs ${i < stepIndex ? "bg-pink-600 text-white" : i === stepIndex ? "bg-ink text-white ring-4 ring-pink-100" : "bg-white border border-gray-300 text-gray-400"}`}>{i < stepIndex ? "✓" : i + 1}</span>
              <span className={`uppercase tracking-[0.12em] ${i <= stepIndex ? "text-gray-900" : "text-gray-400"}`}>{humanize(s)}</span>
            </li>
          ))}
        </ol>
      ) : (
        <div className="bg-white border border-gray-200 rounded-2xl p-5 text-gray-700">
          This order was {order.status}{order.cancel_reason ? `: ${order.cancel_reason}` : "."}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-white rounded-[1.75rem] shadow-soft border border-gray-100 p-6 md:p-7">
          <h2 className="font-display text-2xl font-semibold text-ink mb-3">Items</h2>
          <ul className="divide-y">
            {order.items.map((l) => (
              <li key={l.id} className="py-3 flex items-center gap-4">
                <Thumb src={l.image_url} name={l.item_name} className="w-14 h-16" />
                <div className="flex-1">
                  <Link to={`/product/${l.item_id}`} className="font-display text-lg font-semibold text-gray-900 hover:text-pink-700">{l.item_name}</Link>
                  <p className="text-xs text-gray-500">{formatMoney(l.unit_price)} × {l.quantity}</p>
                </div>
                <span className="font-medium text-gray-900">{formatMoney(l.line_total)}</span>
              </li>
            ))}
          </ul>
          <dl className="border-t mt-3 pt-4 space-y-2 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatMoney(order.subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Shipping</dt><dd>{Number(order.shipping_fee) === 0 ? "Free" : formatMoney(order.shipping_fee)}</dd></div>
            <div className="flex justify-between items-baseline border-t pt-3"><dt className="font-medium">Total</dt><dd className="font-display text-2xl font-semibold text-ink">{formatMoney(order.total)}</dd></div>
          </dl>
        </div>
        <div className="space-y-6">
          <div className="bg-white rounded-[1.75rem] shadow-soft border border-gray-100 p-6 text-sm leading-relaxed">
            <h2 className="font-display text-xl font-semibold text-ink mb-2">Delivery</h2>
            <p>{order.shipping.name}</p>
            <p>{order.shipping.address}</p>
            <p>{order.shipping.city} {order.shipping.postal_code}</p>
            <p className="text-gray-500 mt-1">{order.shipping.phone}</p>
          </div>
          <div className="bg-white rounded-[1.75rem] shadow-soft border border-gray-100 p-6 text-sm">
            <h2 className="font-display text-xl font-semibold text-ink mb-2">Payment</h2>
            <p>Cash on delivery · <span className="font-medium">{humanize(order.payment_status)}</span></p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[1.75rem] shadow-soft border border-gray-100 p-6 md:p-7">
        <h2 className="font-display text-2xl font-semibold text-ink mb-4">History</h2>
        <ul className="space-y-4 text-sm border-l border-pink-200 ml-1 pl-5">
          {order.history.map((h, i) => (
            <li key={i} className="relative">
              <span className="absolute -left-[25px] top-1.5 w-2.5 h-2.5 rounded-full bg-pink-500 ring-4 ring-white" />
              <div>
                <p className="font-medium">{humanize(h.to_status)} <span className="text-gray-400 font-normal">· {formatDate(h.created_at, true)} · {h.changed_by || "System"}</span></p>
                {h.note && <p className="text-gray-600">{h.note}</p>}
              </div>
            </li>
          ))}
        </ul>
      </div>

      <Modal open={cancelOpen} title="Cancel this order?" onClose={() => setCancelOpen(false)}>
        <label htmlFor="reason" className="block text-sm text-gray-700 mb-1">Reason (optional)</label>
        <textarea id="reason" rows={3} maxLength={500} className={inputClass} value={reason} onChange={(e) => setReason(e.target.value)} />
        <div className="flex justify-end gap-2 mt-4">
          <button className={btnSecondary} onClick={() => setCancelOpen(false)}>Keep order</button>
          <button className="bg-red-600 text-white px-5 py-2.5 rounded-full text-sm disabled:opacity-50 hover:bg-red-700" disabled={busy} onClick={cancel}>{busy ? "Cancelling…" : "Cancel order"}</button>
        </div>
      </Modal>
    </div>
  );
}
