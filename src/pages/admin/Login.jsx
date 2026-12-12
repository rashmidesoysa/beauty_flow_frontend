import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaSpinner,
} from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";

export default function AdminLogin() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [serverError, setServerError] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setServerError(null);

    const result = await login(formData);

    if (result.success) {
      navigate(location.state?.from?.pathname || "/admin", { replace: true });
    } else {
      setServerError(result.error || "Invalid email or password");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-ink bg-[radial-gradient(circle_at_15%_20%,rgba(207,98,126,0.45),transparent_45%),radial-gradient(circle_at_85%_85%,rgba(149,102,144,0.55),transparent_50%)] py-12 px-4">
      <div className="bg-white rounded-[2rem] shadow-lift max-w-md w-full p-8 md:p-10">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-pink-300 via-pink-500 to-purple-700 shadow-soft rounded-2xl flex items-center justify-center mx-auto mb-4 transform rotate-45">
            <span className="text-white text-3xl font-display font-semibold transform -rotate-45">
              BF
            </span>
          </div>
          <h1 className="text-4xl font-semibold text-ink">Admin Login</h1>
          <p className="text-gray-500 mt-2">Sign in to your admin account</p>
        </div>

        {/* Display Server Error */}
        {serverError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
            ⚠️ {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-4">
            <label className="block text-[11px] uppercase tracking-[0.18em] text-gray-600 mb-2">
              Email Address
            </label>
            <div className="relative">
              <FaEnvelope className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                value={formData.email}
                onChange={(e) => {
                  setFormData({ ...formData, email: e.target.value });
                  setServerError(null);
                }}
                className="w-full pl-10 pr-3 py-3 border border-gray-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-200 focus:border-pink-400 transition"
                placeholder="admin@beautyflow.com"
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-[11px] uppercase tracking-[0.18em] text-gray-600 mb-2">
              Password
            </label>
            <div className="relative">
              <FaLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={(e) => {
                  setFormData({ ...formData, password: e.target.value });
                  setServerError(null);
                }}
                className="w-full pl-10 pr-10 py-3 border border-gray-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-200 focus:border-pink-400 transition"
                placeholder="••••••"
                required
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-ink text-white py-3.5 rounded-full text-sm uppercase tracking-[0.18em] shadow-soft hover:bg-purple-800 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <FaSpinner className="animate-spin" />
                Logging in...
              </>
            ) : (
              "Login"
            )}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-gray-500">
          Need an account? Ask an existing administrator to create one for you.
        </p>
      </div>
    </div>
  );
}
