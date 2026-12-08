import { Link } from "react-router-dom";

export default function NotFound({ admin = false }) {
  return (
    <div className={`${admin ? "py-24" : "pt-32 pb-24"} text-center`}>
      <p className="text-6xl font-bold text-pink-600">404</p>
      <h1 className="text-2xl font-semibold text-gray-800 mt-4">Page not found</h1>
      <p className="text-gray-500 mt-2">The page you're looking for doesn't exist or has moved.</p>
      <Link to={admin ? "/admin" : "/"} className="inline-block mt-6 bg-pink-600 text-white px-6 py-3 rounded-lg hover:bg-pink-700">
        {admin ? "Back to dashboard" : "Back to home"}
      </Link>
    </div>
  );
}
