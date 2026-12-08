import { useState } from "react";
import { useAsync } from "../../hooks/useAsync";
import { Link } from "react-router-dom";
import { customerApi } from "../../api/customer";
import { formatDate, formatMoney } from "../../utils/format";
import { errorMessage } from "../../utils/errors";
import { EmptyState, OrderStatusBadge, Pagination, Spinner } from "../../components/ui/Kit";

export default function Orders() {
  const [page, setPage] = useState(1);
  const res = useAsync(() => customerApi.getOrders(page).then((r) => r.data), [page]);
  const state = { loading: res.loading, data: res.data?.data || [], meta: res.data?.meta || null, error: res.error ? errorMessage(res.error) : null };

  return (
    <div>
      <h1 className="text-3xl font-semibold text-gray-900 mb-4">My orders</h1>
      {state.loading ? (
        <Spinner />
      ) : state.error ? (
        <p className="text-red-600" role="alert">{state.error}</p>
      ) : state.data.length === 0 ? (
        <EmptyState title="No orders yet" message="When you place an order it will show up here." action={<Link to="/shop" className="text-pink-600 font-semibold">Start shopping</Link>} />
      ) : (
        <div className="bg-white rounded-2xl shadow-soft border border-gray-100 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-blush/50 text-left text-[11px] uppercase tracking-[0.16em] text-gray-600">
              <tr>
                <th className="p-3">Order</th>
                <th className="p-3">Placed</th>
                <th className="p-3">Items</th>
                <th className="p-3">Total</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {state.data.map((o) => (
                <tr key={o.id} className="border-t hover:bg-gray-50" data-testid="order-row">
                  <td className="p-3"><Link to={`/account/orders/${o.order_number}`} className="text-pink-600 font-semibold hover:underline">{o.order_number}</Link></td>
                  <td className="p-3">{formatDate(o.created_at)}</td>
                  <td className="p-3">{o.items_count}</td>
                  <td className="p-3">{formatMoney(o.total)}</td>
                  <td className="p-3"><OrderStatusBadge status={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination meta={state.meta} onPage={setPage} />
    </div>
  );
}
