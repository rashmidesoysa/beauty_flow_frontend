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
    <div className="group bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col" data-testid="product-card">
      <Link to={`/product/${product.id}`} className="block relative overflow-hidden h-60">
        {imageUrl ? (
          <img src={imageUrl} alt={product.item_name} loading="lazy" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-pink-100 to-purple-100 flex items-center justify-center">
            <span className="text-gray-400">No Image</span>
          </div>
        )}
        {outOfStock && <span className="absolute top-3 left-3 bg-gray-800/80 text-white text-xs px-2 py-1 rounded-full">Out of stock</span>}
        <button
          onClick={handleWish}
          aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute top-3 right-3 bg-white/90 text-pink-600 p-2 rounded-full shadow hover:bg-pink-600 hover:text-white transition"
        >
          {inWishlist ? <FaHeart size={16} /> : <FaRegHeart size={16} />}
        </button>
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2">
          {product.category_name && <span className="text-xs text-pink-600 bg-pink-50 px-2 py-1 rounded-full">{product.category_name}</span>}
          {product.rating ? (
            <span className="text-xs text-gray-600 flex items-center gap-1"><FaStar className="text-yellow-400" /> {product.rating} ({product.review_count})</span>
          ) : null}
        </div>
        <Link to={`/product/${product.id}`}>
          <h3 className="font-semibold text-gray-800 mt-2 mb-1 hover:text-pink-600 transition line-clamp-2">{product.item_name}</h3>
        </Link>
        {product.brand_name && <p className="text-xs text-gray-500">{product.brand_name}</p>}
        <div className="mt-auto pt-3">
          <span className="text-lg font-bold text-pink-600">{formatMoney(product.list_price)}</span>
          <button
            onClick={handleAdd}
            disabled={outOfStock}
            className="mt-3 w-full bg-gradient-to-r from-pink-500 to-purple-500 text-white py-2 rounded-lg font-medium hover:opacity-90 transition disabled:from-gray-300 disabled:to-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <FaShoppingCart size={14} /> {outOfStock ? "Out of stock" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}
