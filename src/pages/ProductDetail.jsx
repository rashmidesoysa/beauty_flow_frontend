import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { FaStar, FaRegStar, FaMinus, FaPlus, FaHeart, FaRegHeart } from "react-icons/fa";
import toast from "react-hot-toast";
import { shopService } from "../api/shop";
import { useAsync } from "../hooks/useAsync";
import { customerApi } from "../api/customer";
import { useCustomerAuth, MAX_QTY_PER_LINE } from "../context/CustomerAuthContext";
import { getImageUrl } from "../utils/helpers";
import { formatMoney, formatDate } from "../utils/format";
import { errorMessage } from "../utils/errors";
import { Spinner, inputClass, btnPrimary, Stars } from "../components/ui/Kit";

function ReviewForm({ itemId, existing, onSaved }) {
  const [rating, setRating] = useState(existing?.rating || 5);
  const [title, setTitle] = useState(existing?.title || "");
  const [comment, setComment] = useState(existing?.comment || "");
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await customerApi.submitReview(itemId, { rating, title, comment });
      toast.success("Thank you for your review!");
      onSaved();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="bg-pink-50 rounded-xl p-4 space-y-3" aria-label="Write a review">
      <p className="font-semibold text-gray-800">{existing ? "Update your review" : "Write a review"}</p>
      <div className="flex gap-1" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button type="button" key={n} onClick={() => setRating(n)} aria-label={`${n} stars`} className="text-yellow-400">
            {n <= rating ? <FaStar size={22} /> : <FaRegStar size={22} />}
          </button>
        ))}
      </div>
      <input className={inputClass} placeholder="Title (optional)" value={title} maxLength={150} onChange={(e) => setTitle(e.target.value)} />
      <textarea className={inputClass} rows={3} placeholder="What did you think?" value={comment} maxLength={2000} onChange={(e) => setComment(e.target.value)} />
      <button className={btnPrimary} disabled={saving}>{saving ? "Saving…" : "Submit review"}</button>
    </form>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState([]);
  const [eligibility, setEligibility] = useState(null);
  const { isAuthenticated, addToCart, wishlistIds, toggleWishlist } = useCustomerAuth();

  const loadReviews = useCallback(() => {
    shopService.getItemReviews(id).then(({ data }) => setReviews(data.data || [])).catch(() => setReviews([]));
    if (isAuthenticated) customerApi.reviewEligibility(id).then(({ data }) => setEligibility(data.data)).catch(() => setEligibility(null));
  }, [id, isAuthenticated]);

  const productRes = useAsync(() => shopService.getItemDetails(id).then((r) => r.data), [id]);
  const loading = productRes.loading;
  const product = productRes.data;
  const error = productRes.error ? (productRes.error.response?.status === 404 ? "This product is no longer available." : "Failed to load product details.") : null;

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  if (loading) return <div className="pt-36 min-h-screen"><Spinner /></div>;

  if (error || !product) {
    return (
      <div className="pt-36 pb-20 bg-cream min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 text-lg">{error || "Product not found"}</p>
          <Link to="/shop" className="mt-4 inline-block bg-ink text-white px-6 py-2 rounded-full hover:bg-purple-800">Back to Shop</Link>
        </div>
      </div>
    );
  }

  const maxQty = Math.max(0, Math.min(product.available_qty, MAX_QTY_PER_LINE));
  const imageUrl = getImageUrl(product.image_url);
  const inWishlist = wishlistIds.includes(product.id);

  return (
    <div className="pt-36 pb-20 bg-cream min-h-screen">
      <div className="container mx-auto px-4 space-y-8">
        <nav className="text-[11px] uppercase tracking-[0.18em] text-gray-500" aria-label="Breadcrumb">
          <Link to="/shop" className="hover:text-pink-600">Shop</Link> / {product.category_name && <><Link to={`/shop?category=${product.category_id}`} className="hover:text-pink-600">{product.category_name}</Link> / </>}<span className="text-gray-700">{product.item_name}</span>
        </nav>
        <div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
            <div className="rounded-[2.5rem] overflow-hidden bg-blush shadow-lift aspect-square">
              {imageUrl ? (
                <img src={imageUrl} alt={product.item_name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-blush via-pink-100 to-purple-100 flex flex-col items-center justify-center gap-4">
                  <span className="w-40 h-40 rounded-full bg-white/70 ring-1 ring-white flex items-center justify-center font-display text-8xl italic text-pink-500">{product.item_name?.charAt(0)}</span>
                  <span className="text-[11px] uppercase tracking-[0.3em] text-pink-400">No Image Available</span>
                </div>
              )}
            </div>

            <div className="lg:py-6">
              <span className="eyebrow">{product.brand_name || product.category_name}</span>
              <h1 className="text-4xl md:text-5xl font-semibold text-ink mt-3 leading-tight">{product.item_name}</h1>
              {product.rating && (
                <div className="flex items-center gap-2 mt-2 text-sm text-gray-600">
                  <Stars value={product.rating} /> {product.rating} · {product.review_count} review(s)
                </div>
              )}
              <p className="text-2xl font-medium text-gray-900 my-5">{formatMoney(product.list_price)}</p>
              <p className="text-gray-600 mb-6 whitespace-pre-line font-light leading-relaxed">{product.description || "No description available for this product."}</p>

              <div className="mb-6 text-sm bg-white rounded-2xl border border-gray-100 px-4 py-3">
                {product.available_qty > 0 ? (
                  <span className="font-semibold text-green-600" data-testid="stock-status">
                    ✓ In stock{product.available_qty <= 5 ? ` — only ${product.available_qty} left` : ""}
                  </span>
                ) : (
                  <span className="font-semibold text-red-600" data-testid="stock-status">Out of stock</span>
                )}
                {product.best_before && <p className="text-gray-500 mt-1">Best before: {formatDate(product.best_before)} or later</p>}
              </div>

              <div className="flex items-center gap-4 mb-6">
                <span className="text-[11px] uppercase tracking-[0.18em] text-gray-700">Quantity</span>
                <div className="flex items-center bg-white border border-gray-200 rounded-full overflow-hidden">
                  <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="px-4 py-2.5 hover:bg-blush" aria-label="Decrease quantity"><FaMinus size={12} /></button>
                  <span className="px-4 py-2.5 min-w-10 text-center" data-testid="qty">{quantity}</span>
                  <button onClick={() => setQuantity((q) => Math.min(maxQty || 1, q + 1))} disabled={quantity >= maxQty} className="px-4 py-2.5 hover:bg-blush disabled:opacity-40" aria-label="Increase quantity"><FaPlus size={12} /></button>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 mb-6">
                <button onClick={() => addToCart(product, quantity)} disabled={maxQty === 0} className="flex-1 bg-ink text-white px-6 py-4 rounded-full text-sm uppercase tracking-[0.18em] shadow-lift hover:bg-purple-800 transition disabled:bg-gray-300 disabled:shadow-none">
                  {maxQty === 0 ? "Out of stock" : "Add to Cart"}
                </button>
                <button onClick={() => toggleWishlist(product)} className="px-6 py-4 border border-gray-300 bg-white text-gray-800 rounded-full text-sm uppercase tracking-[0.18em] hover:border-pink-400 hover:text-pink-700 transition flex items-center gap-2">
                  {inWishlist ? <FaHeart /> : <FaRegHeart />} {inWishlist ? "Wishlisted" : "Wishlist"}
                </button>
              </div>

              <dl className="border-t border-gray-200 pt-5 grid grid-cols-2 gap-y-2 text-sm">
                <dt className="text-gray-600">Item code</dt><dd className="text-gray-800 text-right">{product.item_code}</dd>
                {product.brand_name && (<><dt className="text-gray-600">Brand</dt><dd className="text-gray-800 text-right">{product.brand_name}</dd></>)}
                {product.category_name && (<><dt className="text-gray-600">Category</dt><dd className="text-gray-800 text-right">{product.category_name}</dd></>)}
                {product.unit_of_measure && (<><dt className="text-gray-600">Unit</dt><dd className="text-gray-800 text-right">{product.unit_pack ? `${Number(product.unit_pack)} ` : ""}{product.unit_of_measure}</dd></>)}
              </dl>
            </div>
          </div>
        </div>

        <section className="bg-white rounded-[2rem] shadow-soft border border-gray-100 p-6 md:p-10" aria-labelledby="reviews-heading">
          <h2 id="reviews-heading" className="text-3xl font-semibold text-ink mb-5">Customer reviews</h2>
          {eligibility?.eligible && <div className="mb-6"><ReviewForm itemId={product.id} existing={eligibility.existing} onSaved={loadReviews} /></div>}
          {isAuthenticated && eligibility && !eligibility.eligible && <p className="text-sm text-gray-500 mb-4">You can review this product once it has been delivered to you.</p>}
          {reviews.length === 0 ? (
            <p className="text-gray-500">No reviews yet.</p>
          ) : (
            <ul className="divide-y">
              {reviews.map((r) => (
                <li key={r.id} className="py-4">
                  <div className="flex items-center gap-2"><Stars value={r.rating} size={14} /><span className="font-semibold text-gray-800">{r.title}</span></div>
                  {r.comment && <p className="text-gray-600 mt-1">{r.comment}</p>}
                  <p className="text-xs text-gray-400 mt-1">{r.author} · {formatDate(r.created_at)}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
