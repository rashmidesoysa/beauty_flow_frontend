import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { customerApi } from "../../api/customer";
import { useCustomerAuth } from "../../context/CustomerAuthContext";
import ProductCard from "../../components/shop/ProductCard";
import { EmptyState, Spinner } from "../../components/ui/Kit";

export default function Wishlist() {
  const { wishlistIds } = useCustomerAuth();
  const [items, setItems] = useState(null);

  useEffect(() => {
    customerApi.getWishlist().then(({ data }) => setItems(data.data)).catch(() => setItems([]));
  }, []);

  if (!items) return <Spinner />;
  const visible = items.filter((i) => wishlistIds.includes(i.id));

  return (
    <div>
      <h1 className="text-3xl font-semibold text-gray-900 mb-4">Wishlist</h1>
      {visible.length === 0 ? (
        <EmptyState title="Your wishlist is empty" message="Tap the heart on any product to save it here." action={<Link to="/shop" className="text-pink-600 font-semibold">Browse products</Link>} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {visible.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
