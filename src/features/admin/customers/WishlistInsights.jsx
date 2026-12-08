import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { reviewAdminApi } from "../../../api/admin";
import { formatMoney } from "../../../utils/format";
import { errorMessage } from "../../../utils/errors";
import { EmptyState, PageHeader, Spinner } from "../../../components/ui/Kit";

export default function WishlistInsights() {
  const [rows, setRows] = useState(null);
  useEffect(() => {
    reviewAdminApi.wishlists().then(({ data }) => setRows(data.data)).catch((e) => toast.error(errorMessage(e)));
  }, []);
  const max = Math.max(1, ...(rows || []).map((r) => r.wish_count));

  return (
    <div>
      <PageHeader title="Wishlist insights" subtitle="Products customers are saving for later: a demand signal for purchasing and promotions." />
      {!rows ? <Spinner /> : rows.length === 0 ? <EmptyState title="No wishlist activity yet" /> : (
        <div className="bg-white rounded-2xl shadow-soft border border-gray-100 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-blush/40 text-left text-[11px] uppercase tracking-[0.14em] text-gray-600"><tr><th className="p-3">Item</th><th className="p-3 w-1/3">Wishlisted by</th><th className="p-3">In stock</th><th className="p-3">Price</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.item_id} className="border-t">
                  <td className="p-3">{r.item_name}<div className="text-xs text-gray-400">{r.item_code}</div></td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <div className="h-2 rounded bg-pink-500" style={{ width: `${(r.wish_count / max) * 100}%` }} />
                      <span className="text-gray-700">{r.wish_count}</span>
                    </div>
                  </td>
                  <td className={`p-3 ${Number(r.stock_qty) <= 0 ? "text-red-600 font-semibold" : ""}`}>{r.stock_qty}</td>
                  <td className="p-3">{formatMoney(r.list_price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
