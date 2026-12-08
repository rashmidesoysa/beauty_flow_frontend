import { useEffect, useState } from "react";
import { useAsync } from "../../../hooks/useAsync";
import toast from "react-hot-toast";
import { Bar } from "react-chartjs-2";
import { FaFileCsv } from "react-icons/fa";
import { reportApi } from "../../../api/admin";
import { baseOptions, PINK, PURPLE } from "../../../components/admin/charts";
import { formatMoney } from "../../../utils/format";
import { errorMessage } from "../../../utils/errors";
import { downloadBlob } from "../../../utils/download";
import { localIso } from "../../../utils/validation";
import { PageHeader, Spinner, StatTile, btnSecondary, inputClass } from "../../../components/ui/Kit";

const daysAgo = (n) => localIso(new Date(Date.now() - n * 86400000));

export default function Reports() {
  const [filters, setFilters] = useState({ from: daysAgo(29), to: localIso(), group: "day" });
  const { data, loading, error } = useAsync(() => reportApi.sales(filters).then((r) => r.data.data), [filters]);
  useEffect(() => {
    if (error) toast.error(errorMessage(error));
  }, [error]);

  const set = (k) => (e) => setFilters((f) => ({ ...f, [k]: e.target.value }));
  const exportCsv = (req, name) => downloadBlob(req, name).catch((e) => toast.error(errorMessage(e)));

  const chart = data && {
    labels: data.rows.map((r) => r.period),
    datasets: [
      { label: "Revenue", data: data.rows.map((r) => r.revenue), backgroundColor: PINK },
      { label: "Gross profit", data: data.rows.map((r) => r.gross_profit), backgroundColor: PURPLE },
    ],
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        subtitle="Sales and profitability for delivered and in-progress orders (cancelled and returned orders are excluded)."
        actions={
          <>
            <button className={btnSecondary} onClick={() => exportCsv(reportApi.salesExport(filters), "sales.csv")}><FaFileCsv /> Sales CSV</button>
            <button className={btnSecondary} onClick={() => exportCsv(reportApi.stockExport(), "stock.csv")}><FaFileCsv /> Stock CSV</button>
            <button className={btnSecondary} onClick={() => exportCsv(reportApi.suppliersExport({}), "suppliers.csv")}><FaFileCsv /> Suppliers CSV</button>
          </>
        }
      />
      <div className="bg-white rounded-2xl shadow-soft border border-gray-100 p-4 flex flex-wrap items-end gap-3">
        <label className="text-sm">From<input type="date" className={inputClass} value={filters.from} max={filters.to} onChange={set("from")} /></label>
        <label className="text-sm">To<input type="date" className={inputClass} value={filters.to} min={filters.from} onChange={set("to")} /></label>
        <label className="text-sm">Group by
          <select className={inputClass} value={filters.group} onChange={set("group")}><option value="day">Day</option><option value="month">Month</option></select>
        </label>
        <div className="flex gap-2">
          {[[6, "7 days"], [29, "30 days"], [89, "90 days"], [364, "12 months"]].map(([n, label]) => (
            <button key={n} className="text-xs px-3 py-2 rounded-lg border hover:bg-gray-50" onClick={() => setFilters({ from: daysAgo(n), to: localIso(), group: n > 89 ? "month" : "day" })}>{label}</button>
          ))}
        </div>
      </div>

      {loading || !data ? <Spinner /> : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            <StatTile label="Orders" value={data.totals.orders} />
            <StatTile label="Items sold" value={data.totals.items_sold} tone="blue" />
            <StatTile label="Revenue" value={formatMoney(data.totals.revenue)} tone="pink" />
            <StatTile label="Cost of goods" value={formatMoney(data.totals.cost)} tone="amber" />
            <StatTile label="Gross profit" value={formatMoney(data.totals.gross_profit)} tone="green" hint={data.totals.revenue ? `${((data.totals.gross_profit / data.totals.revenue) * 100).toFixed(1)}% margin` : null} />
          </div>
          <div className="bg-white rounded-2xl shadow-soft border border-gray-100 p-5">
            <h2 className="font-semibold mb-3">Revenue vs gross profit</h2>
            <div className="h-80"><Bar data={chart} options={{ ...baseOptions, plugins: { legend: { display: true, position: "bottom" } } }} /></div>
          </div>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl shadow-soft border border-gray-100 p-5">
              <h2 className="font-semibold mb-3">Top selling items</h2>
              {data.top_items.length === 0 ? <p className="text-sm text-gray-500">No sales in this period.</p> : (
                <table className="w-full text-sm">
                  <thead className="text-left text-[11px] uppercase tracking-[0.14em] text-gray-500"><tr><th className="py-2">Item</th><th>Qty</th><th className="text-right">Revenue</th></tr></thead>
                  <tbody>{data.top_items.map((t) => <tr key={t.item_id} className="border-t"><td className="py-2">{t.item_name}</td><td>{t.qty_sold}</td><td className="text-right">{formatMoney(t.revenue)}</td></tr>)}</tbody>
                </table>
              )}
            </div>
            <div className="bg-white rounded-2xl shadow-soft border border-gray-100 p-5 overflow-x-auto">
              <h2 className="font-semibold mb-3">Breakdown</h2>
              <table className="w-full text-sm">
                <thead className="text-left text-[11px] uppercase tracking-[0.14em] text-gray-500"><tr><th className="py-2">Period</th><th>Orders</th><th>Revenue</th><th className="text-right">Profit</th></tr></thead>
                <tbody>{data.rows.filter((r) => r.orders > 0).map((r) => <tr key={r.period} className="border-t"><td className="py-2">{r.period}</td><td>{r.orders}</td><td>{formatMoney(r.revenue)}</td><td className="text-right">{formatMoney(r.gross_profit)}</td></tr>)}</tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
