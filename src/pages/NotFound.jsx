import { Link } from "react-router-dom";

export default function NotFound({ admin = false }) {
  if (admin) {
    return (
      <div className="py-24 text-center">
        <p className="font-display text-7xl font-semibold text-pink-600">404</p>
        <h1 className="text-3xl font-semibold text-ink mt-4">Page not found</h1>
        <p className="text-gray-500 mt-2">The page you're looking for doesn't exist or has moved.</p>
        <Link to="/admin" className="inline-block mt-6 bg-ink text-white px-6 py-3 rounded-full hover:bg-purple-800">Back to dashboard</Link>
      </div>
    );
  }
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-blush to-cream pt-44 pb-28 text-center">
      <div className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-[36rem] h-[36rem] rounded-full bg-pink-200/40 blur-3xl" />
      <div className="relative container mx-auto px-4">
        <p className="font-display italic text-[8rem] md:text-[11rem] leading-none text-pink-300">404</p>
        <h1 className="text-4xl md:text-5xl font-semibold text-ink mt-2">Page not found</h1>
        <p className="text-gray-600 font-light mt-3 max-w-md mx-auto">The page you're looking for doesn't exist or has moved. Let's get you back to something lovely.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="inline-flex bg-ink text-white px-7 py-3.5 rounded-full text-xs uppercase tracking-[0.18em] hover:bg-purple-800">Back to home</Link>
          <Link to="/shop" className="inline-flex border border-gray-300 bg-white text-gray-800 px-7 py-3.5 rounded-full text-xs uppercase tracking-[0.18em] hover:border-pink-400 hover:text-pink-700">Browse the shop</Link>
        </div>
      </div>
    </section>
  );
}
