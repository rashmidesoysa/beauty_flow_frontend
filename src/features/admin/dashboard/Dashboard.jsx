import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Line } from "react-chartjs-2";
import { FaMoneyBillWave, FaShoppingCart, FaHourglassHalf, FaUsers, FaBoxOpen, FaExclamationTriangle, FaCalendarTimes, FaChartLine } from "react-icons/fa";
import { dashboardApi } from "../../../api/admin";
import { baseOptions, PINK } from "../../../components/admin/charts";
import { formatDate, formatMoney, humanize } from "../../../utils/format";
import { errorMessage } from "../../../utils/errors";
import { Badge, OrderStatusBadge, PageHeader, Spinner, StatTile } from "../../../components/ui/Kit";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    dashboardApi.get().then(({ data }) => setData(data.data)).catch((e) => setError(errorMessage(e)));
  }, []);

  if (error) return <p className="text-red-600" role="alert">{error}</p>;
  if (!data) return <Spinner />;
  const k = data.kpis;

  const chart = {
    labels: data.sales_last_30_days.map((r) => r.period.slice(5)),
    datasets: [{ label: "Revenue", data: data.sales_last_30_days.map((r) => r.revenue), borderColor: PINK, backgroundColor: "rgba(219,39,119,0.12)", fill: true, tension: 0.3 }],
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" subtitle="Today's snapshot of sales, orders and stock health." />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatTile label="Sales today" value={formatMoney(k.sales_today)} icon={FaMoneyBillWave} />
        <StatTile label="Sales this month" value={formatMoney(k.sales_month)} icon={FaChartLine} tone="purple" />
        <StatTile label="Orders this month" value={k.orders_month} icon={FaShoppingCart} tone="blue" />
        <StatTile label="Pending orders" value={k.pending_orders} icon={FaHourglassHalf} tone="amber" hint={<Link to="/admin/orders?status=pending" className="text-pink-600">Review now</Link>} />
        <StatTile label="Customers" value={k.customers} icon={FaUsers} tone="green" />
        <StatTile label="Active products" value={k.active_products} icon={FaBoxOpen} tone="purple" />
        <StatTile label="Low / out of stock" value={k.low_stock} icon={FaExclamationTriangle} tone="red" hint={<Link to="/admin/inventory?status=LOW_STOCK" className="text-pink-600">View items</Link>} />
        <StatTile label="Batches near expiry" value={k.near_expiry} icon={FaCalendarTimes} tone="amber" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white rounded-2xl shadow-soft border border-gray-100 p-5">
          <h2 className="font-semibold text-gray-800 mb-3">Revenue, last 30 days</h2>
          <div className="h-72"><Line data={chart} options={baseOptions} /></div>
        </div>
        <div className="bg-white rounded-2xl shadow-soft border border-gray-100 p-5">
          <h2 className="font-semibold text-gray-800 mb-3">Orders by status</h2>
          <ul className="space-y-2">
            {Object.entries(data.order_status).map(([s, c]) => (
              <li key={s} className="flex items-center justify-between">
                <OrderStatusBadge status={s} />
                <Link to={`/admin/orders?status=${s}`} className="font-semibold text-gray-700 hover:text-pink-600">{c}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl shadow-soft border border-gray-100 p-5">
          <h2 className="font-semibold text-gray-800 mb-3">Recent orders</h2>
          {data.recent_orders.length === 0 ? <p className="text-sm text-gray-500">No orders yet.</p> : (
            <ul className="divide-y text-sm">
              {data.recent_orders.map((o) => (
                <li key={o.id} className="py-2 flex items-center justify-between gap-2">
                  <div>
                    <Link to={`/admin/orders/${o.id}`} className="font-medium text-pink-600 hover:underline">{o.order_number}</Link>
                    <p className="text-xs text-gray-500">{o.shipping_name} · {formatDate(o.created_at)}</p>
                  </div>
                  <div className="text-right">
                    <p>{formatMoney(o.total)}</p>
                    <OrderStatusBadge status={o.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="bg-white rounded-2xl shadow-soft border border-gray-100 p-5">
          <h2 className="font-semibold text-gray-800 mb-3">Top sellers this month</h2>
          {data.top_items.length === 0 ? <p className="text-sm text-gray-500">No sales yet this month.</p> : (
            <ol className="space-y-2 text-sm">
              {data.top_items.map((t, i) => (
                <li key={t.item_id} className="flex justify-between gap-2">
                  <span>{i + 1}. {t.item_name}</span>
                  <span className="text-gray-500">{t.qty_sold} sold</span>
                </li>
              ))}
            </ol>
          )}
        </div>
        <div className="bg-white rounded-2xl shadow-soft border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-gray-800">Open stock alerts</h2>
            <Link to="/admin/inventory?tab=alerts" className="text-xs text-pink-600">See all</Link>
          </div>
          {data.alerts.length === 0 ? <p className="text-sm text-gray-500">No open alerts.</p> : (
            <ul className="space-y-2 text-sm">
              {data.alerts.map((a) => (
                <li key={a.id}>
                  <Badge className="bg-red-50 text-red-700 mr-2">{humanize(a.type)}</Badge>
                  <span className="text-gray-700">{a.message}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
