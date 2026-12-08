import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { reviewAdminApi } from "../../../api/admin";
import { formatDate } from "../../../utils/format";
import { errorMessage } from "../../../utils/errors";
import { showAlert } from "../../../utils/alert";
import { Badge, Stars, EmptyState, PageHeader, Pagination, Spinner, inputClass } from "../../../components/ui/Kit";

export default function ReviewsList() {
  const [status, setStatus] = useState("");
  const [rating, setRating] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);

  const load = useCallback(() => {
    reviewAdminApi.list({ status: status || undefined, rating: rating || undefined, page }).then(({ data }) => setData(data)).catch((e) => toast.error(errorMessage(e)));
  }, [status, rating, page]);
  useEffect(load, [load]);

  const toggle = async (r) => {
    try {
      const { data } = await reviewAdminApi.toggle(r.id);
      toast.success(data.message);
      load();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };
  const remove = async (r) => {
    const res = await showAlert.confirmDelete(`the review by ${r.user?.name || "this customer"}`);
    if (!res.isConfirmed) return;
    try {
      await reviewAdminApi.remove(r.id);
      toast.success("Review deleted");
      load();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <div>
      <PageHeader title="Reviews & ratings" subtitle="Only customers with a delivered order can review a product. Hide reviews that break the guidelines." />
      <div className="flex gap-2 mb-4">
        <select className={`${inputClass} max-w-xs`} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Visibility">
          <option value="">All reviews</option><option value="approved">Published</option><option value="hidden">Hidden</option>
        </select>
        <select className={`${inputClass} max-w-xs`} value={rating} onChange={(e) => { setRating(e.target.value); setPage(1); }} aria-label="Rating">
          <option value="">Any rating</option>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}
        </select>
      </div>
      {!data ? <Spinner /> : data.data.length === 0 ? <EmptyState title="No reviews yet" /> : (
        <div className="space-y-3">
          {data.data.map((r) => (
            <div key={r.id} className="bg-white rounded-2xl shadow-soft border border-gray-100 p-4">
              <div className="flex flex-wrap items-center gap-3">
                <Stars value={r.rating} />
                <span className="font-medium">{r.item?.item_name}</span>
                <span className="text-xs text-gray-400">by {r.user?.name} · {formatDate(r.created_at)}</span>
                {r.is_approved ? <Badge className="bg-green-100 text-green-700">Published</Badge> : <Badge className="bg-gray-200 text-gray-600">Hidden</Badge>}
                <div className="flex-1" />
                <button onClick={() => toggle(r)} className="text-sm text-gray-700 hover:underline">{r.is_approved ? "Hide" : "Publish"}</button>
                <button onClick={() => remove(r)} className="text-sm text-red-600 hover:underline">Delete</button>
              </div>
              {r.title && <p className="font-semibold mt-2">{r.title}</p>}
              {r.comment && <p className="text-sm text-gray-700 mt-1">{r.comment}</p>}
            </div>
          ))}
        </div>
      )}
      <Pagination meta={data?.meta} onPage={setPage} />
    </div>
  );
}
