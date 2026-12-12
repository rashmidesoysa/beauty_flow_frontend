import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FaPlus, FaTrash } from "react-icons/fa";
import { grnApi } from "../../../api/admin";
import { supplierApi } from "../../../api/supplier";
import { itemApi } from "../../../api/item";
import { formatMoney } from "../../../utils/format";
import { todayIso, validateGrn } from "../../../utils/validation";
import { errorMessage, fieldErrors } from "../../../utils/errors";
import { Field, PageHeader, Spinner, btnPrimary, btnSecondary, inputClass } from "../../../components/ui/Kit";

const blankLine = () => ({ key: crypto.randomUUID(), item_id: "", batch_number: "", manufacture_date: "", expiry_date: "", qty_received: "", qty_rejected: "0", unit_cost: "" });

export default function GrnCreate() {
  const navigate = useNavigate();
  const [suppliers, setSuppliers] = useState(null);
  const [items, setItems] = useState([]);
  const [header, setHeader] = useState({ supplier_id: "", supplier_invoice_no: "", expected_date: "", received_date: todayIso(), remarks: "" });
  const [lines, setLines] = useState([blankLine()]);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([supplierApi.getAll(), itemApi.getAll()])
      .then(([s, i]) => {
        setSuppliers(s.data.suppliers.filter((x) => x.is_active));
        setItems(i.data.data);
      })
      .catch((e) => toast.error(errorMessage(e)));
  }, []);

  const itemsById = useMemo(() => Object.fromEntries(items.map((i) => [String(i.id), i])), [items]);
  const total = lines.reduce((t, l) => t + (Number(l.qty_received || 0) - Number(l.qty_rejected || 0)) * Number(l.unit_cost || 0), 0);

  const setH = (k) => (e) => setHeader((h) => ({ ...h, [k]: e.target.value }));
  const setL = (key, k, v) =>
    setLines((ls) =>
      ls.map((l) => {
        if (l.key !== key) return l;
        const next = { ...l, [k]: v };
        if (k === "item_id" && itemsById[v] && !l.unit_cost) next.unit_cost = String(itemsById[v].cost_price ?? "");
        return next;
      }),
    );

  const submit = async (e) => {
    e.preventDefault();
    const v = validateGrn(header, lines, itemsById);
    setErrors(v);
    if (Object.keys(v).length) {
      toast.error("Please fix the highlighted fields.");
      return;
    }
    setSaving(true);
    try {
      const { data } = await grnApi.create({
        ...header,
        supplier_invoice_no: header.supplier_invoice_no || null,
        expected_date: header.expected_date || null,
        remarks: header.remarks || null,
        items: lines.map(({ key: _key, ...l }) => ({
          ...l,
          item_id: Number(l.item_id),
          qty_received: Number(l.qty_received),
          qty_rejected: Number(l.qty_rejected || 0),
          unit_cost: Number(l.unit_cost),
          manufacture_date: l.manufacture_date || null,
          expiry_date: l.expiry_date || null,
        })),
      });
      toast.success(data.message);
      navigate("/admin/grn");
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (!suppliers) return <Spinner />;
  const err = (i, k) => errors[`items.${i}.${k}`];

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <PageHeader title="New Goods Received Note" subtitle="Record what arrived from the supplier. Rejected units are not added to stock." actions={<Link to="/admin/grn" className={btnSecondary}>Cancel</Link>} />
      <div className="bg-white rounded-2xl shadow-soft border border-gray-100 p-5 grid grid-cols-1 md:grid-cols-4 gap-4">
        <Field label="Supplier" htmlFor="supplier_id" error={errors.supplier_id} required>
          <select id="supplier_id" className={inputClass} value={header.supplier_id} onChange={setH("supplier_id")}>
            <option value="">Select supplier</option>
            {suppliers.map((s) => <option key={s.id} value={s.id}>{s.sup_code} · {s.fname} {s.lname}</option>)}
          </select>
        </Field>
        <Field label="Supplier invoice no." htmlFor="inv" error={errors.supplier_invoice_no}><input id="inv" className={inputClass} value={header.supplier_invoice_no} onChange={setH("supplier_invoice_no")} /></Field>
        <Field label="Expected date" htmlFor="exp" error={errors.expected_date}><input id="exp" type="date" className={inputClass} value={header.expected_date} onChange={setH("expected_date")} /></Field>
        <Field label="Received date" htmlFor="rec" error={errors.received_date} required><input id="rec" type="date" max={todayIso()} className={inputClass} value={header.received_date} onChange={setH("received_date")} /></Field>
        <div className="md:col-span-4"><Field label="Remarks" htmlFor="remarks"><input id="remarks" className={inputClass} value={header.remarks} onChange={setH("remarks")} maxLength={500} /></Field></div>
      </div>

      <div className="bg-white rounded-2xl shadow-soft border border-gray-100 p-5 overflow-x-auto">
        <h2 className="font-semibold mb-3">Lines</h2>
        <table className="w-full text-sm min-w-[900px]">
          <thead className="text-left text-[11px] uppercase tracking-[0.14em] text-gray-500"><tr><th className="pb-2 w-64">Item</th><th>Batch no.</th><th>Mfg date</th><th>Expiry</th><th className="w-24">Received</th><th className="w-24">Rejected</th><th className="w-28">Unit cost</th><th className="text-right">Line total</th><th></th></tr></thead>
          <tbody>
            {lines.map((l, i) => {
              const item = itemsById[l.item_id];
              return (
                <tr key={l.key} className="align-top border-t" data-testid="grn-line">
                  <td className="py-2 pr-2">
                    <select aria-label={`Item for line ${i + 1}`} className={inputClass} value={l.item_id} onChange={(e) => setL(l.key, "item_id", e.target.value)}>
                      <option value="">Select item</option>
                      {items.map((it) => <option key={it.id} value={it.id}>{it.item_code} · {it.item_name}</option>)}
                    </select>
                    {err(i, "item_id") && <p className="text-red-500 text-xs mt-1">{err(i, "item_id")}</p>}
                  </td>
                  <td className="py-2 pr-2"><input aria-label="Batch number" className={inputClass} value={l.batch_number} onChange={(e) => setL(l.key, "batch_number", e.target.value)} />{err(i, "batch_number") && <p className="text-red-500 text-xs mt-1">{err(i, "batch_number")}</p>}</td>
                  <td className="py-2 pr-2"><input aria-label="Manufacture date" type="date" className={inputClass} value={l.manufacture_date} onChange={(e) => setL(l.key, "manufacture_date", e.target.value)} />{err(i, "manufacture_date") && <p className="text-red-500 text-xs mt-1">{err(i, "manufacture_date")}</p>}</td>
                  <td className="py-2 pr-2"><input aria-label="Expiry date" type="date" className={inputClass} value={l.expiry_date} onChange={(e) => setL(l.key, "expiry_date", e.target.value)} />{item?.track_expiry && <p className="text-[11px] text-gray-400">required</p>}{err(i, "expiry_date") && <p className="text-red-500 text-xs mt-1">{err(i, "expiry_date")}</p>}</td>
                  <td className="py-2 pr-2"><input aria-label="Quantity received" type="number" min="1" className={inputClass} value={l.qty_received} onChange={(e) => setL(l.key, "qty_received", e.target.value)} />{err(i, "qty_received") && <p className="text-red-500 text-xs mt-1">{err(i, "qty_received")}</p>}</td>
                  <td className="py-2 pr-2"><input aria-label="Quantity rejected" type="number" min="0" className={inputClass} value={l.qty_rejected} onChange={(e) => setL(l.key, "qty_rejected", e.target.value)} />{err(i, "qty_rejected") && <p className="text-red-500 text-xs mt-1">{err(i, "qty_rejected")}</p>}</td>
                  <td className="py-2 pr-2"><input aria-label="Unit cost" type="number" min="0" step="0.01" className={inputClass} value={l.unit_cost} onChange={(e) => setL(l.key, "unit_cost", e.target.value)} />{err(i, "unit_cost") && <p className="text-red-500 text-xs mt-1">{err(i, "unit_cost")}</p>}</td>
                  <td className="py-2 text-right whitespace-nowrap">{formatMoney((Number(l.qty_received || 0) - Number(l.qty_rejected || 0)) * Number(l.unit_cost || 0))}</td>
                  <td className="py-2 pl-2">{lines.length > 1 && <button type="button" onClick={() => setLines((ls) => ls.filter((x) => x.key !== l.key))} className="text-red-500 p-2" aria-label={`Remove line ${i + 1}`}><FaTrash /></button>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="flex items-center justify-between mt-4">
          <button type="button" className={btnSecondary} onClick={() => setLines((ls) => [...ls, blankLine()])}><FaPlus /> Add line</button>
          <p className="font-bold">Accepted value: {formatMoney(total)}</p>
        </div>
      </div>
      <div className="flex justify-end">
        <button className={btnPrimary} disabled={saving}>{saving ? "Posting…" : "Post GRN"}</button>
      </div>
    </form>
  );
}
