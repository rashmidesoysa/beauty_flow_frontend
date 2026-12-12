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
      <h1 className="text-3xl md:text-4xl font-semibold text-ink mb-1">Wishlist</h1>
      <p className="text-gray-500 font-light mb-6">{visible.length ? `${visible.length} saved favourite${visible.length > 1 ? "s" : ""}` : "Save the products you love for later."}</p>
      {visible.length === 0 ? (
        <EmptyState title="Your wishlist is empty" message="Tap the heart on any product to save it here." action={<Link to="/shop" className="inline-flex bg-ink text-white px-6 py-3 rounded-full text-xs uppercase tracking-[0.18em] hover:bg-purple-800">Browse products</Link>} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-10">
          {visible.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
