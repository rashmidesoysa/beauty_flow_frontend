import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { orderAdminApi } from "../../../api/admin";
import { formatDate, formatMoney, humanize } from "../../../utils/format";
import { errorMessage } from "../../../utils/errors";
import { Modal, OrderStatusBadge, PageHeader, Spinner, btnPrimary, btnSecondary, inputClass } from "../../../components/ui/Kit";

const ACTION_LABELS = {
  confirmed: "Confirm order",
  processing: "Start processing",
  shipped: "Mark as shipped",
  delivered: "Mark as delivered",
  cancelled: "Cancel order",
  returned: "Record return",
};

export default function AdminOrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);
  const [action, setAction] = useState(null);
  const [note, setNote] = useState("");
  const [restock, setRestock] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    orderAdminApi.get(id).then(({ data }) => setOrder(data.data)).catch((e) => setError(errorMessage(e)));
  }, [id]);
  useEffect(load, [load]);

  const submit = async () => {
    if (action === "cancelled" && !note.trim()) {
      toast.error("Please give a reason for cancelling.");
      return;
    }
    setBusy(true);
    try {
      const { data } = await orderAdminApi.updateStatus(id, { status: action, note: note || null, restock: action === "returned" ? restock : undefined });
      setOrder(data.data);
      toast.success(data.message);
      setAction(null);
      setNote("");
    } catch (e) {
      const shortages = e.response?.data?.context?.shortages;
      toast.error(shortages?.length ? `Not enough stock: ${shortages.map((s) => s.item_name || s.item_id).join(", ")}` : errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  if (error) return <p className="text-red-600" role="alert">{error}</p>;
  if (!order) return <Spinner />;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Order ${order.order_number}`}
        subtitle={`Placed ${formatDate(order.created_at, true)}`}
        actions={<Link to="/admin/orders" className={btnSecondary}>Back to orders</Link>}
      />
      <div className="bg-white rounded-2xl shadow-soft border border-gray-100 p-5 flex flex-wrap items-center gap-3">
        <span className="text-sm text-gray-600">Status:</span>
        <span data-testid="admin-order-status"><OrderStatusBadge status={order.status} /></span>
        <div className="flex-1" />
        {order.allowed_transitions.length === 0 && <span className="text-sm text-gray-500">No further actions.</span>}
        {order.allowed_transitions.map((s) => (
          <button key={s} onClick={() => { setAction(s); setNote(""); setRestock(true); }} className={s === "cancelled" ? "px-4 py-2 rounded-lg border border-red-300 text-red-600 hover:bg-red-50" : btnPrimary}>
            {ACTION_LABELS[s] || humanize(s)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-soft border border-gray-100 p-5 overflow-x-auto">
          <h2 className="font-semibold mb-3">Items</h2>
          <table className="w-full text-sm">
            <thead className="text-left text-[11px] uppercase tracking-[0.14em] text-gray-500"><tr><th className="py-2">Item</th><th>Qty</th><th>Unit price</th><th>Unit cost</th><th className="text-right">Line total</th></tr></thead>
            <tbody>
              {order.items.map((l) => (
                <tr key={l.id} className="border-t">
                  <td className="py-2">{l.item_name}<div className="text-xs text-gray-400">{l.item_code}</div></td>
                  <td>{l.quantity}</td>
                  <td>{formatMoney(l.unit_price)}</td>
                  <td>{l.unit_cost != null ? formatMoney(l.unit_cost) : "Set on confirm"}</td>
                  <td className="text-right">{formatMoney(l.line_total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <dl className="border-t mt-3 pt-3 text-sm space-y-1 max-w-xs ml-auto">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatMoney(order.subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Shipping</dt><dd>{formatMoney(order.shipping_fee)}</dd></div>
            <div className="flex justify-between font-bold"><dt>Total</dt><dd>{formatMoney(order.total)}</dd></div>
          </dl>
        </div>
        <div className="space-y-6 text-sm">
          <div className="bg-white rounded-2xl shadow-soft border border-gray-100 p-5">
            <h2 className="font-semibold mb-2">Customer & delivery</h2>
            <p className="font-medium">{order.shipping.name}</p>
            <p>{order.shipping.phone}</p>
            <p>{order.shipping.address}, {order.shipping.city} {order.shipping.postal_code}</p>
            {order.customer && <p className="mt-2 text-gray-500">{order.customer.cus_code} · {order.customer.email}</p>}
            {order.notes && <p className="mt-2 p-2 bg-yellow-50 rounded">Note: {order.notes}</p>}
          </div>
          <div className="bg-white rounded-2xl shadow-soft border border-gray-100 p-5">
            <h2 className="font-semibold mb-2">Payment</h2>
            <p>{order.payment_method} · {humanize(order.payment_status)}</p>
            {order.payment?.paid_at && <p className="text-gray-500">Collected {formatDate(order.payment.paid_at, true)}</p>}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-soft border border-gray-100 p-5">
        <h2 className="font-semibold mb-3">Status history</h2>
        <ul className="space-y-3 text-sm">
          {order.history.map((h, i) => (
            <li key={i} className="flex gap-3">
              <span className="w-2 h-2 mt-1.5 rounded-full bg-pink-500 shrink-0" />
              <div>
                <p><span className="font-medium">{h.from_status ? `${humanize(h.from_status)} → ` : ""}{humanize(h.to_status)}</span> <span className="text-gray-400">· {formatDate(h.created_at, true)} · {h.changed_by || "System"}</span></p>
                {h.note && <p className="text-gray-600">{h.note}</p>}
              </div>
            </li>
          ))}
        </ul>
      </div>

      <Modal open={!!action} title={ACTION_LABELS[action] || ""} onClose={() => setAction(null)}>
        {action === "confirmed" && <p className="text-sm text-gray-600 mb-3">Confirming allocates stock from the batches that expire first and deducts it from inventory.</p>}
        {action === "cancelled" && <p className="text-sm text-gray-600 mb-3">Any stock already allocated to this order will be returned to its batches.</p>}
        {action === "returned" && (
          <label className="flex items-center gap-2 text-sm mb-3">
            <input type="checkbox" checked={restock} onChange={(e) => setRestock(e.target.checked)} /> Return the goods to sellable stock
          </label>
        )}
        <label htmlFor="note" className="block text-sm text-gray-700 mb-1">Note {action === "cancelled" ? "(required)" : "(optional, visible to the customer)"}</label>
        <textarea id="note" rows={3} maxLength={500} className={inputClass} value={note} onChange={(e) => setNote(e.target.value)} />
        <div className="flex justify-end gap-2 mt-4">
          <button className={btnSecondary} onClick={() => setAction(null)}>Close</button>
          <button className={btnPrimary} disabled={busy} onClick={submit}>{busy ? "Saving…" : ACTION_LABELS[action]}</button>
        </div>
      </Modal>
    </div>
  );
}
