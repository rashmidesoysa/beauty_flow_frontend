import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { customerAdminApi } from "../../../api/admin";
import { formatDate, formatMoney } from "../../../utils/format";
import { errorMessage } from "../../../utils/errors";
import { showAlert } from "../../../utils/alert";
import { Badge, EmptyState, Modal, OrderStatusBadge, PageHeader, Pagination, Spinner, inputClass } from "../../../components/ui/Kit";

export default function CustomersList() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [data, setData] = useState(null);
  const [viewId, setViewId] = useState(null);

  const load = useCallback(() => {
    customerAdminApi.list({ page, search: q || undefined }).then(({ data }) => setData(data)).catch((e) => toast.error(errorMessage(e)));
  }, [page, q]);
  useEffect(load, [load]);

  const toggle = async (c) => {
    const ok = await showAlert.confirm(c.is_active ? `Deactivate ${c.name}? They will be signed out and unable to log in.` : `Re-activate ${c.name}?`);
    if (!ok) return;
    try {
      const { data } = await customerAdminApi.toggleStatus(c.id);
      toast.success(data.message);
      load();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <div>
      <PageHeader title="Customers" subtitle="Registered shoppers, their order history and lifetime spend." />
      <form onSubmit={(e) => { e.preventDefault(); setPage(1); setQ(search); }} className="flex gap-2 max-w-md mb-4">
        <input className={inputClass} placeholder="Name, e-mail, phone or code" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search customers" />
        <button className="px-4 rounded-lg bg-gray-800 text-white">Search</button>
      </form>
      {!data ? <Spinner /> : data.data.length === 0 ? <EmptyState title="No customers found" /> : (
        <div className="bg-white rounded-2xl shadow-soft border border-gray-100 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-blush/40 text-left text-[11px] uppercase tracking-[0.14em] text-gray-600"><tr><th className="p-3">Customer</th><th className="p-3">Contact</th><th className="p-3">City</th><th className="p-3">Orders</th><th className="p-3">Spent</th><th className="p-3">Joined</th><th className="p-3">Status</th><th className="p-3"></th></tr></thead>
            <tbody>
              {data.data.map((c) => (
                <tr key={c.id} className="border-t hover:bg-gray-50">
                  <td className="p-3"><button onClick={() => setViewId(c.id)} className="font-medium text-pink-600 hover:underline">{c.name}</button><div className="text-xs text-gray-400">{c.cus_code}</div></td>
                  <td className="p-3">{c.email}<div className="text-xs text-gray-400">{c.phone}</div></td>
                  <td className="p-3">{c.city || "—"}</td>
                  <td className="p-3">{c.orders_count}</td>
                  <td className="p-3">{formatMoney(c.total_spent)}</td>
                  <td className="p-3">{formatDate(c.created_at)}</td>
                  <td className="p-3">{c.is_active ? <Badge className="bg-green-100 text-green-700">Active</Badge> : <Badge className="bg-gray-200 text-gray-600">Inactive</Badge>}</td>
                  <td className="p-3"><button onClick={() => toggle(c)} className="text-gray-700 hover:underline">{c.is_active ? "Deactivate" : "Activate"}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination meta={data?.meta} onPage={setPage} />
      {viewId && <CustomerView id={viewId} onClose={() => setViewId(null)} />}
    </div>
  );
}

function CustomerView({ id, onClose }) {
  const [c, setC] = useState(null);
  useEffect(() => {
    customerAdminApi.get(id).then(({ data }) => setC(data.data)).catch((e) => toast.error(errorMessage(e)));
  }, [id]);
  return (
    <Modal open title={c ? `${c.fname} ${c.lname}` : "Customer"} onClose={onClose} wide>
      {!c ? <Spinner /> : (
        <div className="space-y-4 text-sm">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div><p className="text-gray-500">Code</p><p className="font-medium">{c.cus_code}</p></div>
            <div><p className="text-gray-500">E-mail</p><p className="font-medium break-all">{c.email}</p></div>
            <div><p className="text-gray-500">Phone</p><p className="font-medium">{c.phone}</p></div>
            <div><p className="text-gray-500">Address</p><p className="font-medium">{[c.address, c.city, c.postal_code].filter(Boolean).join(", ") || "—"}</p></div>
          </div>
          <h3 className="font-semibold">Orders</h3>
          {c.orders.length === 0 ? <p className="text-gray-500">No orders yet.</p> : (
            <table className="w-full">
              <thead className="text-left text-[11px] uppercase tracking-[0.14em] text-gray-500"><tr><th className="py-2">Order</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>
                {c.orders.map((o) => (
                  <tr key={o.id} className="border-t">
                    <td className="py-2"><Link to={`/admin/orders/${o.id}`} className="text-pink-600 hover:underline">{o.order_number}</Link></td>
                    <td>{formatDate(o.created_at)}</td><td>{o.items_count}</td><td>{formatMoney(o.total)}</td><td><OrderStatusBadge status={o.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </Modal>
  );
}
