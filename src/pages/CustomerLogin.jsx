import { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { AuthShell } from "../components/store/StoreUI";
import {
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaSpinner,
} from "react-icons/fa";
import { useCustomerAuth } from "../context/CustomerAuthContext";

export default function CustomerLogin() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const { login } = useCustomerAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";
  const verified = new URLSearchParams(location.search).get("verified");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const result = await login(formData);

    if (result.success) {
      // Redirect to the page user was trying to access or home
      const redirectTo = result.redirectTo || from;
      setTimeout(() => {
        navigate(redirectTo, { replace: true });
      }, 500);
    }
    setLoading(false);
  };

  return (
    <AuthShell quote={<>Welcome back to your <span className="italic text-pink-300">glow</span> ritual.</>}>
      <div className="bg-white rounded-[2rem] shadow-lift lg:shadow-soft border border-gray-100 max-w-md w-full p-8 md:p-10">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-pink-300 via-pink-500 to-purple-700 shadow-soft rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-2xl font-display font-semibold">BF</span>
          </div>
          <h1 className="text-4xl font-semibold text-ink">Customer Login</h1>
          <p className="text-gray-500 mt-2">Welcome back!</p>
        </div>

        {verified === "1" && (
          <p className="mb-4 rounded-lg bg-green-50 text-green-700 p-3 text-sm" role="status">Your e-mail is verified. Please log in.</p>
        )}
        {verified === "invalid" && (
          <p className="mb-4 rounded-lg bg-red-50 text-red-700 p-3 text-sm" role="alert">That verification link is invalid or has expired. Log in and request a new one from your profile.</p>
        )}
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-[11px] uppercase tracking-[0.18em] text-gray-600 mb-2">Email</label>
            <div className="relative">
              <FaEnvelope className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="w-full pl-10 pr-3 py-3 border border-gray-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-200 focus:border-pink-400 transition"
                placeholder="Enter your email"
                required
              />
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-[11px] uppercase tracking-[0.18em] text-gray-600 mb-2">Password</label>
            <div className="relative">
              <FaLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="w-full pl-10 pr-10 py-3 border border-gray-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-200 focus:border-pink-400 transition"
                placeholder="Enter your password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-ink text-white py-3.5 rounded-full text-sm uppercase tracking-[0.18em] shadow-soft hover:bg-purple-800 transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? <FaSpinner className="animate-spin" /> : "Login"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Don't have an account?{" "}
            <Link
              to="/customer/register"
              className="text-pink-600 hover:underline"
            >
              Register here
            </Link>
          </p>
        </div>
      </div>
    </AuthShell>
  );
}
