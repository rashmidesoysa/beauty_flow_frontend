import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaFileCsv } from "react-icons/fa";
import { reportApi } from "../../../api/admin";
import { formatMoney } from "../../../utils/format";
import { errorMessage } from "../../../utils/errors";
import { downloadBlob } from "../../../utils/download";
import { EmptyState, PageHeader, Spinner, btnSecondary, inputClass } from "../../../components/ui/Kit";

const scoreTone = (s) => (s == null ? "text-gray-400" : s >= 80 ? "text-green-600" : s >= 60 ? "text-amber-600" : "text-red-600");
const pct = (v) => (v == null ? "—" : `${v}%`);

export default function SupplierPerformance() {
  const [range, setRange] = useState({ from: "", to: "" });
  const [rows, setRows] = useState(null);

  useEffect(() => {
    reportApi.suppliers({ from: range.from || undefined, to: range.to || undefined }).then(({ data }) => setRows(data.data)).catch((e) => toast.error(errorMessage(e)));
  }, [range]);

  return (
    <div>
      <PageHeader
        title="Supplier performance"
        subtitle="On-time delivery, defect rate and return frequency from posted GRNs. Default window: last 12 months."
        actions={<button className={btnSecondary} onClick={() => downloadBlob(reportApi.suppliersExport({ from: range.from || undefined, to: range.to || undefined }), "supplier-performance.csv").catch((e) => toast.error(errorMessage(e)))}><FaFileCsv /> Export</button>}
      />
      <div className="flex gap-2 mb-4 items-end">
        <label className="text-sm">From<input type="date" className={inputClass} value={range.from} onChange={(e) => setRange((r) => ({ ...r, from: e.target.value }))} /></label>
        <label className="text-sm">To<input type="date" className={inputClass} value={range.to} onChange={(e) => setRange((r) => ({ ...r, to: e.target.value }))} /></label>
      </div>
      {!rows ? <Spinner /> : rows.length === 0 ? <EmptyState title="No suppliers" /> : (
        <div className="bg-white rounded-2xl shadow-soft border border-gray-100 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-blush/40 text-left text-[11px] uppercase tracking-[0.14em] text-gray-600"><tr><th className="p-3">Supplier</th><th className="p-3">GRNs</th><th className="p-3">On-time</th><th className="p-3">Avg delay</th><th className="p-3">Units recv.</th><th className="p-3">Defect rate</th><th className="p-3">Return freq.</th><th className="p-3">Purchases</th><th className="p-3">Score</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.supplier_id} className="border-t">
                  <td className="p-3">{r.name}<div className="text-xs text-gray-400">{r.sup_code}{r.lead_time_days ? ` · lead time ${r.lead_time_days}d` : ""}</div></td>
                  <td className="p-3">{r.grn_count}</td>
                  <td className="p-3">{pct(r.on_time_rate)} <span className="text-xs text-gray-400">({r.on_time_deliveries})</span></td>
                  <td className="p-3">{r.avg_delay_days == null ? "—" : `${r.avg_delay_days} d`}</td>
                  <td className="p-3">{r.units_received}</td>
                  <td className="p-3">{pct(r.defect_rate)}</td>
                  <td className="p-3">{pct(r.return_frequency)}</td>
                  <td className="p-3">{formatMoney(r.purchase_value)}</td>
                  <td className={`p-3 font-bold ${scoreTone(r.score)}`}>{r.score ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-gray-500 mt-3">Score (0-100) weights on-time delivery 50%, quality (100 − defect rate) 30% and returns (100 − return frequency) 20%. Suppliers without GRNs in the window have no score.</p>
    </div>
  );
}
