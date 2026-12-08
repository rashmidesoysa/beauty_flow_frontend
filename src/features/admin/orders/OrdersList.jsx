import { useState } from "react";
import { useAsync } from "../../../hooks/useAsync";
import { Link, useSearchParams } from "react-router-dom";
import { orderAdminApi } from "../../../api/admin";
import { formatDate, formatMoney, humanize } from "../../../utils/format";
import { errorMessage } from "../../../utils/errors";
import { EmptyState, OrderStatusBadge, PageHeader, Pagination, Spinner, inputClass } from "../../../components/ui/Kit";

const STATUSES = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned"];

export default function OrdersList() {
  const [params, setParams] = useSearchParams();
  const status = params.get("status") || "";
  const page = Number(params.get("page") || 1);
  const [search, setSearch] = useState(params.get("search") || "");
  const searchParam = params.get("search") || "";
  const res = useAsync(() => orderAdminApi.list({ status: status || undefined, search: searchParam || undefined, page }).then((r) => r.data), [status, page, searchParam]);
  const state = { loading: res.loading, rows: res.data?.data || [], meta: res.data?.meta || null, counts: res.data?.status_counts || {} };
  const error = res.error ? errorMessage(res.error) : null;

  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!("page" in patch)) next.delete("page");
    setParams(next);
  };

  return (
    <div>
      <PageHeader title="Orders" subtitle="Confirm, fulfil and track customer orders. Stock is allocated (FEFO) when an order is confirmed." />
      <div className="flex flex-wrap gap-2 mb-4">
        <button onClick={() => update({ status: "" })} className={`px-3 py-1.5 rounded-full text-sm border ${!status ? "bg-pink-600 text-white border-pink-600" : "bg-white"}`}>All</button>
        {STATUSES.map((s) => (
          <button key={s} onClick={() => update({ status: s })} className={`px-3 py-1.5 rounded-full text-sm border ${status === s ? "bg-pink-600 text-white border-pink-600" : "bg-white"}`}>
            {humanize(s)} <span className="opacity-70">({state.counts[s] ?? 0})</span>
          </button>
        ))}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); update({ search }); }} className="mb-4 flex gap-2 max-w-md">
        <input className={inputClass} placeholder="Order no., customer name or phone" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search orders" />
        <button className="px-4 rounded-lg bg-gray-800 text-white">Search</button>
      </form>
      {error && <p className="text-red-600 mb-3" role="alert">{error}</p>}
      {state.loading ? <Spinner /> : state.rows.length === 0 ? <EmptyState title="No orders found" /> : (
        <div className="bg-white rounded-2xl shadow-soft border border-gray-100 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-blush/40 text-left text-[11px] uppercase tracking-[0.14em] text-gray-600">
              <tr><th className="p-3">Order</th><th className="p-3">Customer</th><th className="p-3">City</th><th className="p-3">Items</th><th className="p-3">Total</th><th className="p-3">Payment</th><th className="p-3">Status</th><th className="p-3">Placed</th></tr>
            </thead>
            <tbody>
              {state.rows.map((o) => (
                <tr key={o.id} className="border-t hover:bg-gray-50" data-testid="admin-order-row">
                  <td className="p-3"><Link to={`/admin/orders/${o.id}`} className="font-semibold text-pink-600 hover:underline">{o.order_number}</Link></td>
                  <td className="p-3">{o.customer_name}<div className="text-xs text-gray-400">{o.customer_email}</div></td>
                  <td className="p-3">{o.shipping_city}</td>
                  <td className="p-3">{o.items_count}</td>
                  <td className="p-3">{formatMoney(o.total)}</td>
                  <td className="p-3">{o.payment_method} · {humanize(o.payment_status)}</td>
                  <td className="p-3"><OrderStatusBadge status={o.status} /></td>
                  <td className="p-3 whitespace-nowrap">{formatDate(o.created_at, true)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination meta={state.meta} onPage={(p) => update({ page: String(p) })} />
    </div>
  );
}
