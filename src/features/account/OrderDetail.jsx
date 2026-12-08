import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { FaCheckCircle } from "react-icons/fa";
import { customerApi } from "../../api/customer";
import { formatDate, formatMoney, humanize } from "../../utils/format";
import { errorMessage } from "../../utils/errors";
import { getImageUrl } from "../../utils/helpers";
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
        <div className="bg-green-50 border border-green-200 text-green-800 rounded-xl p-4 flex items-center gap-3" role="status">
          <FaCheckCircle /> Thank you! Your order has been placed. Pay {formatMoney(order.total)} in cash on delivery.
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold text-gray-900">Order {order.order_number}</h1>
          <p className="text-sm text-gray-500">Placed {formatDate(order.created_at, true)}</p>
        </div>
        <div className="flex items-center gap-3">
          <span data-testid="order-status"><OrderStatusBadge status={order.status} /></span>
          {order.can_cancel && <button className={btnSecondary} onClick={() => setCancelOpen(true)}>Cancel order</button>}
        </div>
      </div>

      {!terminal ? (
        <ol className="bg-white rounded-2xl shadow-soft border border-gray-100 p-6 grid grid-cols-5 gap-2 text-center text-xs" aria-label="Order progress">
          {STEPS.map((s, i) => (
            <li key={s} className="flex flex-col items-center gap-2">
              <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${i <= stepIndex ? "bg-ink text-white" : "bg-gray-200 text-gray-500"}`}>{i + 1}</span>
              <span className={i <= stepIndex ? "text-gray-800 font-semibold" : "text-gray-400"}>{humanize(s)}</span>
            </li>
          ))}
        </ol>
      ) : (
        <div className="bg-gray-100 rounded-xl p-4 text-gray-700">
          This order was {order.status}{order.cancel_reason ? `: ${order.cancel_reason}` : "."}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-white rounded-2xl shadow-soft border border-gray-100 p-6">
          <h2 className="font-semibold mb-3">Items</h2>
          <ul className="divide-y">
            {order.items.map((l) => (
              <li key={l.id} className="py-3 flex items-center gap-4">
                {getImageUrl(l.image_url) ? <img src={getImageUrl(l.image_url)} alt="" className="w-14 h-14 rounded object-cover" /> : <div className="w-14 h-14 rounded bg-pink-50" />}
                <div className="flex-1">
                  <Link to={`/product/${l.item_id}`} className="font-medium hover:text-pink-600">{l.item_name}</Link>
                  <p className="text-xs text-gray-500">{formatMoney(l.unit_price)} × {l.quantity}</p>
                </div>
                <span className="font-semibold">{formatMoney(l.line_total)}</span>
              </li>
            ))}
          </ul>
          <dl className="border-t mt-3 pt-3 space-y-1 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatMoney(order.subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Shipping</dt><dd>{Number(order.shipping_fee) === 0 ? "Free" : formatMoney(order.shipping_fee)}</dd></div>
            <div className="flex justify-between font-bold text-base"><dt>Total</dt><dd>{formatMoney(order.total)}</dd></div>
          </dl>
        </div>
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-soft border border-gray-100 p-6 text-sm">
            <h2 className="font-semibold mb-2">Delivery</h2>
            <p>{order.shipping.name}</p>
            <p>{order.shipping.address}</p>
            <p>{order.shipping.city} {order.shipping.postal_code}</p>
            <p className="text-gray-500 mt-1">{order.shipping.phone}</p>
          </div>
          <div className="bg-white rounded-2xl shadow-soft border border-gray-100 p-6 text-sm">
            <h2 className="font-semibold mb-2">Payment</h2>
            <p>Cash on delivery · <span className="font-medium">{humanize(order.payment_status)}</span></p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-soft border border-gray-100 p-6">
        <h2 className="font-semibold mb-3">History</h2>
        <ul className="space-y-3 text-sm">
          {order.history.map((h, i) => (
            <li key={i} className="flex gap-3">
              <span className="w-2 h-2 mt-1.5 rounded-full bg-pink-500 shrink-0" />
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
          <button className="bg-red-600 text-white px-4 py-2 rounded-lg disabled:opacity-50" disabled={busy} onClick={cancel}>{busy ? "Cancelling…" : "Cancel order"}</button>
        </div>
      </Modal>
    </div>
  );
}
