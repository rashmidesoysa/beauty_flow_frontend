import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { FaPlus } from "react-icons/fa";
import { grnApi } from "../../../api/admin";
import { formatDate, formatMoney } from "../../../utils/format";
import { errorMessage } from "../../../utils/errors";
import { Badge, EmptyState, Modal, PageHeader, Pagination, Spinner, btnPrimary, inputClass } from "../../../components/ui/Kit";

export default function GrnList() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [data, setData] = useState(null);
  const [viewId, setViewId] = useState(null);

  useEffect(() => {
    grnApi.list({ page, search: q || undefined }).then(({ data }) => setData(data)).catch((e) => toast.error(errorMessage(e)));
  }, [page, q]);

  return (
    <div>
      <PageHeader title="Goods Received Notes" subtitle="Every supplier delivery is recorded as a GRN. Posting a GRN creates stock batches and updates inventory." actions={<Link to="/admin/grn/new" className={btnPrimary}><FaPlus /> New GRN</Link>} />
      <form onSubmit={(e) => { e.preventDefault(); setPage(1); setQ(search); }} className="flex gap-2 max-w-md mb-4">
        <input className={inputClass} placeholder="GRN no. or supplier invoice" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search GRNs" />
        <button className="px-4 rounded-lg bg-gray-800 text-white">Search</button>
      </form>
      {!data ? <Spinner /> : data.data.length === 0 ? <EmptyState title="No GRNs yet" message="Record your first supplier delivery to bring stock in." /> : (
        <div className="bg-white rounded-2xl shadow-soft border border-gray-100 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-blush/40 text-left text-[11px] uppercase tracking-[0.14em] text-gray-600"><tr><th className="p-3">GRN</th><th className="p-3">Supplier</th><th className="p-3">Invoice</th><th className="p-3">Received</th><th className="p-3">On time</th><th className="p-3">Lines</th><th className="p-3">Units (rejected)</th><th className="p-3">Value</th></tr></thead>
            <tbody>
              {data.data.map((g) => (
                <tr key={g.id} className="border-t hover:bg-gray-50">
                  <td className="p-3"><button className="text-pink-600 font-semibold hover:underline" onClick={() => setViewId(g.id)}>{g.grn_number}</button></td>
                  <td className="p-3">{g.supplier?.name}</td>
                  <td className="p-3">{g.supplier_invoice_no || "—"}</td>
                  <td className="p-3">{formatDate(g.received_date)}</td>
                  <td className="p-3">{g.on_time === null ? "—" : g.on_time ? <Badge className="bg-green-100 text-green-700">On time</Badge> : <Badge className="bg-red-100 text-red-700">Late</Badge>}</td>
                  <td className="p-3">{g.items_count}</td>
                  <td className="p-3">{g.total_received} ({g.total_rejected})</td>
                  <td className="p-3">{formatMoney(g.total_amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination meta={data?.meta} onPage={setPage} />
      {viewId && <GrnView id={viewId} onClose={() => setViewId(null)} />}
    </div>
  );
}

function GrnView({ id, onClose }) {
  const [grn, setGrn] = useState(null);
  useEffect(() => {
    grnApi.get(id).then(({ data }) => setGrn(data.data)).catch((e) => toast.error(errorMessage(e)));
  }, [id]);
  return (
    <Modal open title={grn ? `GRN ${grn.grn_number}` : "GRN"} onClose={onClose} wide>
      {!grn ? <Spinner /> : (
        <div className="space-y-4 text-sm">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div><p className="text-gray-500">Supplier</p><p className="font-medium">{grn.supplier?.name}</p></div>
            <div><p className="text-gray-500">Invoice</p><p className="font-medium">{grn.supplier_invoice_no || "—"}</p></div>
            <div><p className="text-gray-500">Expected / received</p><p className="font-medium">{formatDate(grn.expected_date)} / {formatDate(grn.received_date)}</p></div>
            <div><p className="text-gray-500">Posted by</p><p className="font-medium">{grn.created_by_name}</p></div>
          </div>
          <table className="w-full">
            <thead className="text-left text-[11px] uppercase tracking-[0.14em] text-gray-500"><tr><th className="py-2">Item</th><th>Batch</th><th>Expiry</th><th>Received</th><th>Rejected</th><th>Unit cost</th><th className="text-right">Line total</th></tr></thead>
            <tbody>
              {grn.items.map((l) => (
                <tr key={l.id} className="border-t">
                  <td className="py-2">{l.item_name}</td><td>{l.batch_number}</td><td>{formatDate(l.expiry_date)}</td><td>{l.qty_received}</td><td>{l.qty_rejected}</td><td>{formatMoney(l.unit_cost)}</td><td className="text-right">{formatMoney(l.line_total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-right font-bold">Total {formatMoney(grn.total_amount)}</p>
          {grn.remarks && <p className="text-gray-600">Remarks: {grn.remarks}</p>}
        </div>
      )}
    </Modal>
  );
}
