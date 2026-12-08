import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { FaSyncAlt, FaBalanceScale, FaFileCsv } from "react-icons/fa";
import { inventoryApi, reportApi } from "../../../api/admin";
import { formatDate, formatMoney, humanize } from "../../../utils/format";
import { errorMessage, fieldErrors } from "../../../utils/errors";
import { downloadBlob } from "../../../utils/download";
import { showAlert } from "../../../utils/alert";
import { Badge, EmptyState, Field, Modal, PageHeader, Pagination, Spinner, StatTile, StockBadge, btnPrimary, btnSecondary, inputClass } from "../../../components/ui/Kit";

const TABS = [
  { id: "stock", label: "Stock levels" },
  { id: "alerts", label: "Alerts" },
  { id: "movements", label: "Movement ledger" },
];

export default function InventoryPage() {
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") || "stock";
  const setTab = (t) => setParams(t === "stock" ? {} : { tab: t });
  const [busy, setBusy] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const runChecks = async () => {
    setBusy(true);
    try {
      const { data } = await inventoryApi.runChecks();
      const d = data.data;
      toast.success(`Checks complete: ${d.stock_alerts} stock alert(s), ${d.expiry_alerts} expiry alert(s), ${d.expired_batches_written_off} expired batch(es) written off.`);
      setRefreshKey((k) => k + 1);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const reconcile = async () => {
    setBusy(true);
    try {
      const { data } = await inventoryApi.reconcile(false);
      const list = data.data.discrepancies;
      if (!list.length) {
        toast.success("Stock is fully reconciled with the batch ledger.");
      } else {
        const ok = await showAlert.confirm(`${list.length} item(s) differ from their batch totals. Correct the cached stock now?`, "Reconcile stock");
        if (ok) {
          await inventoryApi.reconcile(true);
          toast.success("Stock corrected.");
          setRefreshKey((k) => k + 1);
        }
      }
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Inventory"
        subtitle="Batch-level stock with expiry tracking. Sales draw from the earliest-expiring batch first (FEFO)."
        actions={
          <>
            <button className={btnSecondary} onClick={() => downloadBlob(reportApi.stockExport(), "stock-report.csv").catch((e) => toast.error(errorMessage(e)))}><FaFileCsv /> Export</button>
            <button className={btnSecondary} onClick={reconcile} disabled={busy}><FaBalanceScale /> Reconcile</button>
            <button className={btnPrimary} onClick={runChecks} disabled={busy}><FaSyncAlt className={busy ? "animate-spin" : ""} /> Run checks</button>
          </>
        }
      />
      <div className="flex gap-2 border-b mb-5" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={`px-4 py-2 -mb-px border-b-2 text-sm font-medium ${tab === t.id ? "border-pink-600 text-pink-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
            {t.label}
          </button>
        ))}
      </div>
      {tab === "stock" && <StockTab key={refreshKey} initialStatus={params.get("status") || ""} />}
      {tab === "alerts" && <AlertsTab key={refreshKey} />}
      {tab === "movements" && <MovementsTab key={refreshKey} />}
    </div>
  );
}

function StockTab({ initialStatus }) {
  const [status, setStatus] = useState(initialStatus);
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [data, setData] = useState(null);
  const [batchesFor, setBatchesFor] = useState(null);
  const [adjustFor, setAdjustFor] = useState(null);

  const load = useCallback(() => {
    inventoryApi.list({ status: status || undefined, search: q || undefined }).then(({ data }) => setData(data)).catch((e) => toast.error(errorMessage(e)));
  }, [status, q]);
  useEffect(load, [load]);

  if (!data) return <Spinner />;
  const s = data.summary;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <StatTile label="Items" value={s.items} />
        <StatTile label="Low stock" value={s.low_stock} tone="amber" />
        <StatTile label="Out of stock" value={s.out_of_stock} tone="red" />
        <StatTile label="Near expiry" value={s.near_expiry} tone="amber" />
        <StatTile label="Stock value (cost)" value={formatMoney(s.stock_value)} tone="green" />
      </div>
      <div className="flex flex-wrap gap-2">
        <select className={`${inputClass} max-w-xs`} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          {["IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK", "NEAR_EXPIRY", "EXPIRED"].map((v) => <option key={v} value={v}>{humanize(v)}</option>)}
        </select>
        <form onSubmit={(e) => { e.preventDefault(); setQ(search); }} className="flex gap-2">
          <input className={inputClass} placeholder="Search item" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search items" />
          <button className="px-4 rounded-lg bg-gray-800 text-white">Search</button>
        </form>
      </div>
      {data.data.length === 0 ? <EmptyState title="No items match" /> : (
        <div className="bg-white rounded-2xl shadow-soft border border-gray-100 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-blush/40 text-left text-[11px] uppercase tracking-[0.14em] text-gray-600">
              <tr><th className="p-3">Item</th><th className="p-3">On hand</th><th className="p-3">Sellable</th><th className="p-3">Reserved</th><th className="p-3">Reorder at</th><th className="p-3">Stock</th><th className="p-3">Nearest expiry</th><th className="p-3">Value</th><th className="p-3"></th></tr>
            </thead>
            <tbody>
              {data.data.map((r) => (
                <tr key={r.id} className="border-t hover:bg-gray-50">
                  <td className="p-3">{r.item_name}<div className="text-xs text-gray-400">{r.item_code} · {r.brand || "—"}</div></td>
                  <td className="p-3 font-semibold">{r.stock_qty}</td>
                  <td className="p-3">{r.sellable_qty}</td>
                  <td className="p-3">{r.reserved_qty}</td>
                  <td className="p-3">{r.reorder_level}</td>
                  <td className="p-3"><StockBadge status={r.stock_status} /></td>
                  <td className="p-3">{r.nearest_expiry ? <>{formatDate(r.nearest_expiry)} <StockBadge status={r.expiry_status === "OK" ? null : r.expiry_status} /></> : "—"}</td>
                  <td className="p-3">{formatMoney(r.stock_value)}</td>
                  <td className="p-3 whitespace-nowrap">
                    <button className="text-pink-600 hover:underline mr-3" onClick={() => setBatchesFor(r)}>Batches</button>
                    <button className="text-gray-700 hover:underline" onClick={() => setAdjustFor(r)}>Adjust</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {batchesFor && <BatchesModal item={batchesFor} onClose={() => setBatchesFor(null)} />}
      {adjustFor && <AdjustModal item={adjustFor} onClose={() => setAdjustFor(null)} onDone={() => { setAdjustFor(null); load(); }} />}
    </div>
  );
}

function BatchesModal({ item, onClose }) {
  const [rows, setRows] = useState(null);
  useEffect(() => {
    inventoryApi.batches(item.id).then(({ data }) => setRows(data.data)).catch((e) => toast.error(errorMessage(e)));
  }, [item.id]);
  return (
    <Modal open title={`Batches: ${item.item_name}`} onClose={onClose} wide>
      {!rows ? <Spinner /> : rows.length === 0 ? <p className="text-sm text-gray-500">No batches received yet. Post a GRN to add stock.</p> : (
        <table className="w-full text-sm">
          <thead className="text-left text-[11px] uppercase tracking-[0.14em] text-gray-500"><tr><th className="py-2">Batch</th><th>Received</th><th>Expiry</th><th>Received qty</th><th>Available</th><th>Unit cost</th></tr></thead>
          <tbody>
            {rows.map((b) => (
              <tr key={b.id} className={`border-t ${b.is_expired ? "text-red-600" : ""}`}>
                <td className="py-2">{b.batch_number}</td>
                <td>{formatDate(b.received_at)}</td>
                <td>{b.expiry_date ? `${formatDate(b.expiry_date)} (${b.is_expired ? "expired" : `${b.days_to_expiry} days`})` : "No expiry"}</td>
                <td>{b.qty_received}</td>
                <td className="font-semibold">{b.qty_available}</td>
                <td>{formatMoney(b.unit_cost)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Modal>
  );
}

function AdjustModal({ item, onClose, onDone }) {
  const [form, setForm] = useState({ direction: "out", quantity: "", reason: "", batch_number: "", expiry_date: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const qty = parseInt(form.quantity, 10);
    if (!qty || qty < 1) return setErrors({ quantity: "Enter a quantity of at least 1." });
    if (form.reason.trim().length < 3) return setErrors({ reason: "Give a reason (e.g. damaged, stock count)." });
    setBusy(true);
    try {
      await inventoryApi.adjust({
        item_id: item.id,
        quantity: form.direction === "in" ? qty : -qty,
        reason: form.reason,
        batch_number: form.direction === "in" ? form.batch_number || undefined : undefined,
        expiry_date: form.direction === "in" ? form.expiry_date || undefined : undefined,
      });
      toast.success("Stock adjusted");
      onDone();
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open title={`Adjust stock: ${item.item_name}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3" noValidate>
        <p className="text-sm text-gray-500">On hand: <b>{item.stock_qty}</b>. Use adjustments for damages, losses or stock-count corrections; use a GRN for supplier deliveries.</p>
        <div className="flex gap-4 text-sm">
          <label className="flex items-center gap-2"><input type="radio" checked={form.direction === "out"} onChange={() => setForm((f) => ({ ...f, direction: "out" }))} /> Remove stock</label>
          <label className="flex items-center gap-2"><input type="radio" checked={form.direction === "in"} onChange={() => setForm((f) => ({ ...f, direction: "in" }))} /> Add stock</label>
        </div>
        <Field label="Quantity" htmlFor="adj-qty" error={errors.quantity} required><input id="adj-qty" type="number" min="1" className={inputClass} value={form.quantity} onChange={set("quantity")} /></Field>
        <Field label="Reason" htmlFor="adj-reason" error={errors.reason} required><input id="adj-reason" className={inputClass} value={form.reason} onChange={set("reason")} /></Field>
        {form.direction === "in" && (
          <div className="grid grid-cols-2 gap-3">
            <Field label="Batch number" htmlFor="adj-batch" error={errors.batch_number}><input id="adj-batch" className={inputClass} value={form.batch_number} onChange={set("batch_number")} /></Field>
            <Field label="Expiry date" htmlFor="adj-exp" error={errors.expiry_date}><input id="adj-exp" type="date" className={inputClass} value={form.expiry_date} onChange={set("expiry_date")} /></Field>
          </div>
        )}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className={btnSecondary} onClick={onClose}>Cancel</button>
          <button className={btnPrimary} disabled={busy}>{busy ? "Saving…" : "Save adjustment"}</button>
        </div>
      </form>
    </Modal>
  );
}

function AlertsTab() {
  const [status, setStatus] = useState("open");
  const [rows, setRows] = useState(null);
  const load = useCallback(() => {
    inventoryApi.alerts({ status }).then(({ data }) => setRows(data.data)).catch((e) => toast.error(errorMessage(e)));
  }, [status]);
  useEffect(load, [load]);

  const resolve = async (id) => {
    try {
      await inventoryApi.resolveAlert(id);
      toast.success("Alert resolved");
      load();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <div className="space-y-4">
      <select className={`${inputClass} max-w-xs`} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Alert status">
        <option value="open">Open</option>
        <option value="resolved">Resolved</option>
        <option value="all">All</option>
      </select>
      {!rows ? <Spinner /> : rows.length === 0 ? <EmptyState title="No alerts" message="Low-stock and expiry alerts appear here." /> : (
        <div className="bg-white rounded-2xl shadow-soft border border-gray-100 divide-y">
          {rows.map((a) => (
            <div key={a.id} className="p-4 flex flex-wrap items-center gap-3 text-sm">
              <Badge className={a.type.includes("EXPIR") ? "bg-orange-100 text-orange-800" : "bg-red-100 text-red-700"}>{humanize(a.type)}</Badge>
              <span className="flex-1 text-gray-700">{a.message}</span>
              <span className="text-xs text-gray-400">{formatDate(a.created_at, true)}</span>
              {a.resolved_at ? <span className="text-xs text-green-600">Resolved</span> : <button onClick={() => resolve(a.id)} className="text-pink-600 hover:underline">Resolve</button>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MovementsTab() {
  const [type, setType] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  useEffect(() => {
    inventoryApi.movements({ type: type || undefined, page }).then(({ data }) => setData(data)).catch((e) => toast.error(errorMessage(e)));
  }, [type, page]);

  return (
    <div className="space-y-4">
      <select className={`${inputClass} max-w-xs`} value={type} onChange={(e) => { setType(e.target.value); setPage(1); }} aria-label="Movement type">
        <option value="">All movement types</option>
        {["GRN_IN", "SALE_OUT", "CANCEL_IN", "RETURN_IN", "ADJUST_IN", "ADJUST_OUT", "EXPIRED_OUT"].map((t) => <option key={t} value={t}>{humanize(t)}</option>)}
      </select>
      {!data ? <Spinner /> : data.data.length === 0 ? <EmptyState title="No movements yet" /> : (
        <div className="bg-white rounded-2xl shadow-soft border border-gray-100 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-blush/40 text-left text-[11px] uppercase tracking-[0.14em] text-gray-600"><tr><th className="p-3">When</th><th className="p-3">Item</th><th className="p-3">Type</th><th className="p-3">Qty</th><th className="p-3">Balance</th><th className="p-3">Batch</th><th className="p-3">Note</th><th className="p-3">By</th></tr></thead>
            <tbody>
              {data.data.map((m) => (
                <tr key={m.id} className="border-t">
                  <td className="p-3 whitespace-nowrap">{formatDate(m.created_at, true)}</td>
                  <td className="p-3">{m.item?.item_name}</td>
                  <td className="p-3">{humanize(m.type)}</td>
                  <td className={`p-3 font-semibold ${m.quantity < 0 ? "text-red-600" : "text-green-600"}`}>{m.quantity > 0 ? `+${m.quantity}` : m.quantity}</td>
                  <td className="p-3">{m.balance_after}</td>
                  <td className="p-3">{m.batch_number || "—"}</td>
                  <td className="p-3 text-gray-600">{m.note}</td>
                  <td className="p-3">{m.by || "System"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination meta={data?.meta} onPage={setPage} />
    </div>
  );
}
