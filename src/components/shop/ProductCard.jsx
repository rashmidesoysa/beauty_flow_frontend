import { Link } from "react-router-dom";
import { FaShoppingCart, FaHeart, FaRegHeart, FaStar } from "react-icons/fa";
import { useCustomerAuth } from "../../context/CustomerAuthContext";
import { getImageUrl } from "../../utils/helpers";
import { formatMoney } from "../../utils/format";

export default function ProductCard({ product }) {
  const { addToCart, wishlistIds, toggleWishlist } = useCustomerAuth();
  const imageUrl = getImageUrl(product.image_url);
  const inWishlist = wishlistIds.includes(product.id);
  const outOfStock = product.in_stock === false;

  const handleAdd = (e) => {
    e.preventDefault();
    addToCart(product, 1);
  };

  const handleWish = (e) => {
    e.preventDefault();
    toggleWishlist(product);
  };

  return (
    <div className="group flex flex-col" data-testid="product-card">
      <Link to={`/product/${product.id}`} className="block relative overflow-hidden rounded-[1.75rem] bg-blush aspect-[4/5] shadow-soft">
        {imageUrl ? (
          <img src={imageUrl} alt={product.item_name} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-blush via-pink-100 to-purple-100 flex flex-col items-center justify-center gap-2">
            <span className="w-24 h-24 rounded-full bg-white/70 ring-1 ring-white flex items-center justify-center font-display text-5xl italic text-pink-500 transition-transform duration-700 group-hover:scale-110">
              {product.item_name?.charAt(0)}
            </span>
            <span className="text-[10px] uppercase tracking-[0.3em] text-pink-400">Beauty Flow</span>
          </div>
        )}
        {outOfStock && <span className="absolute top-4 left-4 bg-white/90 text-gray-800 text-[10px] uppercase tracking-[0.18em] px-3 py-1.5 rounded-full">Out of stock</span>}
        <button
          onClick={handleWish}
          aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute top-3.5 right-3.5 w-9 h-9 flex items-center justify-center rounded-full shadow-soft transition ${inWishlist ? "bg-pink-600 text-white" : "bg-white/90 text-pink-600 hover:bg-pink-600 hover:text-white"}`}
        >
          {inWishlist ? <FaHeart size={14} /> : <FaRegHeart size={14} />}
        </button>
        <div className="absolute inset-x-3 bottom-3 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 focus-within:opacity-100 focus-within:translate-y-0 transition duration-300 hidden md:block">
          <span className="block text-center bg-white/90 backdrop-blur text-gray-800 text-[11px] uppercase tracking-[0.2em] py-2.5 rounded-full">Quick view</span>
        </div>
      </Link>

      <div className="pt-4 px-1 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.16em]">
          <span className="text-gray-500 truncate">{product.brand_name || product.category_name}</span>
          {product.rating ? (
            <span className="text-gray-600 flex items-center gap-1 normal-case tracking-normal"><FaStar className="text-gold" /> {product.rating} <span className="text-gray-400">({product.review_count})</span></span>
          ) : null}
        </div>
        <Link to={`/product/${product.id}`}>
          <h3 className="font-display text-xl font-semibold text-gray-900 mt-1 leading-snug hover:text-pink-700 transition line-clamp-2">{product.item_name}</h3>
        </Link>
        {product.category_name && product.brand_name && <p className="text-xs text-pink-600 mt-0.5">{product.category_name}</p>}
        <div className="mt-auto pt-3 flex items-center justify-between gap-3">
          <span className="text-base font-medium text-gray-900">{formatMoney(product.list_price)}</span>
          <button
            onClick={handleAdd}
            disabled={outOfStock}
            className="inline-flex items-center gap-2 bg-ink text-white text-[11px] uppercase tracking-[0.16em] pl-3.5 pr-4 py-2.5 rounded-full hover:bg-purple-800 transition disabled:bg-gray-200 disabled:text-gray-500 disabled:cursor-not-allowed"
          >
            <FaShoppingCart size={11} /> {outOfStock ? "Out of stock" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}
