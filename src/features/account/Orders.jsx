import { useState } from "react";
import { useAsync } from "../../hooks/useAsync";
import { Link } from "react-router-dom";
import { FaChevronRight } from "react-icons/fa";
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
      <h1 className="text-3xl md:text-4xl font-semibold text-ink mb-1">My orders</h1>
      <p className="text-gray-500 font-light mb-6">Track deliveries and view past purchases.</p>
      {state.loading ? (
        <Spinner />
      ) : state.error ? (
        <p className="text-red-600" role="alert">{state.error}</p>
      ) : state.data.length === 0 ? (
        <EmptyState title="No orders yet" message="When you place an order it will show up here." action={<Link to="/shop" className="inline-flex bg-ink text-white px-6 py-3 rounded-full text-xs uppercase tracking-[0.18em] hover:bg-purple-800">Start shopping</Link>} />
      ) : (
        <ul className="space-y-3">
          {state.data.map((o) => (
            <li key={o.id} data-testid="order-row">
              <Link to={`/account/orders/${o.order_number}`} className="group grid grid-cols-2 md:grid-cols-[1.4fr_1fr_0.6fr_1fr_auto_auto] items-center gap-x-4 gap-y-2 bg-white rounded-2xl border border-gray-100 shadow-soft px-5 py-4 hover:border-pink-200 hover:shadow-lift transition">
                <span className="col-span-2 md:col-span-1">
                  <span className="block text-[10px] uppercase tracking-[0.18em] text-gray-400">Order</span>
                  <span className="font-medium text-pink-700 break-all">{o.order_number}</span>
                </span>
                <span><span className="block text-[10px] uppercase tracking-[0.18em] text-gray-400">Placed</span>{formatDate(o.created_at)}</span>
                <span><span className="block text-[10px] uppercase tracking-[0.18em] text-gray-400">Items</span>{o.items_count}</span>
                <span><span className="block text-[10px] uppercase tracking-[0.18em] text-gray-400">Total</span><span className="font-medium text-gray-900">{formatMoney(o.total)}</span></span>
                <span className="justify-self-end md:justify-self-auto"><OrderStatusBadge status={o.status} /></span>
                <FaChevronRight className="hidden md:block text-gray-300 group-hover:text-pink-500 transition" size={12} />
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Pagination meta={state.meta} onPage={setPage} />
    </div>
  );
}
