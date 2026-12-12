import { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { AuthShell } from "../components/store/StoreUI";
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaPhone,
  FaMapMarkerAlt,
  FaCity,
  FaMailBulk,
  FaEye,
  FaEyeSlash,
  FaSpinner,
} from "react-icons/fa";
import { useCustomerAuth } from "../context/CustomerAuthContext";

export default function CustomerRegister() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fname: "",
    lname: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postal_code: "",
    password: "",
    password_confirmation: "",
  });
  const [errors, setErrors] = useState({});
  const { register } = useCustomerAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    if (formData.password.length < 8 || !/[A-Za-z]/.test(formData.password) || !/\d/.test(formData.password)) {
      setErrors({ password: ["Password must be at least 8 characters and contain letters and numbers."] });
      setLoading(false);
      return;
    }

    if (formData.password !== formData.password_confirmation) {
      setErrors({ password_confirmation: ["Passwords do not match"] });
      setLoading(false);
      return;
    }

    const result = await register(formData);

    if (result.success) {
      navigate(from, { replace: true });
    } else {
      setErrors(result.errors || {});
    }
    setLoading(false);
  };

  return (
    <AuthShell quote={<>Join for fresh stock, saved favourites and <span className="italic text-pink-300">easy</span> reorders.</>}>
      <div className="bg-white rounded-[2rem] shadow-lift lg:shadow-soft border border-gray-100 max-w-md w-full p-8 md:p-10">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-pink-300 via-pink-500 to-purple-700 shadow-soft rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-2xl font-display font-semibold">BF</span>
          </div>
          <h1 className="text-3xl font-semibold text-gray-900">Create Account</h1>
          <p className="text-gray-500 mt-2">Join us for exclusive offers</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-gray-700 mb-1 text-sm">
                First Name *
              </label>
              <input
                type="text"
                value={formData.fname}
                onChange={(e) =>
                  setFormData({ ...formData, fname: e.target.value })
                }
                className="w-full px-3 py-3 border border-gray-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-200 focus:border-pink-400 transition"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-1 text-sm">
                Last Name *
              </label>
              <input
                type="text"
                value={formData.lname}
                onChange={(e) =>
                  setFormData({ ...formData, lname: e.target.value })
                }
                className="w-full px-3 py-3 border border-gray-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-200 focus:border-pink-400 transition"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-700 mb-1 text-sm">Email *</label>
            <div className="relative">
              <FaEnvelope className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="w-full pl-10 pr-3 py-3 border border-gray-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-200 focus:border-pink-400 transition"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-700 mb-1 text-sm">Phone *</label>
            <div className="relative">
              <FaPhone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                className="w-full pl-10 pr-3 py-3 border border-gray-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-200 focus:border-pink-400 transition"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-700 mb-1 text-sm">Address</label>
            <div className="relative">
              <FaMapMarkerAlt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={formData.address}
                onChange={(e) =>
                  setFormData({ ...formData, address: e.target.value })
                }
                className="w-full pl-10 pr-3 py-3 border border-gray-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-200 focus:border-pink-400 transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-gray-700 mb-1 text-sm">City</label>
              <div className="relative">
                <FaCity className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) =>
                    setFormData({ ...formData, city: e.target.value })
                  }
                  className="w-full pl-10 pr-3 py-3 border border-gray-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-200 focus:border-pink-400 transition"
                />
              </div>
            </div>
            <div>
              <label className="block text-gray-700 mb-1 text-sm">
                Postal Code
              </label>
              <div className="relative">
                <FaMailBulk className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={formData.postal_code}
                  onChange={(e) =>
                    setFormData({ ...formData, postal_code: e.target.value })
                  }
                  className="w-full pl-10 pr-3 py-3 border border-gray-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-200 focus:border-pink-400 transition"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-gray-700 mb-1 text-sm">
              Password *
            </label>
            <div className="relative">
              <FaLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="w-full pl-10 pr-10 py-3 border border-gray-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-200 focus:border-pink-400 transition"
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

          <div>
            <label className="block text-gray-700 mb-1 text-sm">
              Confirm Password *
            </label>
            <div className="relative">
              <FaLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type={showConfirmPassword ? "text" : "password"}
                value={formData.password_confirmation}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    password_confirmation: e.target.value,
                  })
                }
                className="w-full pl-10 pr-10 py-3 border border-gray-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-200 focus:border-pink-400 transition"
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
            {errors.password_confirmation && (
              <p className="mt-1 text-sm text-red-500">
                {errors.password_confirmation[0]}
              </p>
            )}
          </div>

          {Object.keys(errors).filter((k) => k !== "password_confirmation").length > 0 && (
            <ul className="rounded-lg bg-red-50 text-red-700 p-3 text-sm list-disc pl-6" role="alert">
              {Object.entries(errors)
                .filter(([k]) => k !== "password_confirmation")
                .map(([k, v]) => (
                  <li key={k}>{Array.isArray(v) ? v[0] : v}</li>
                ))}
            </ul>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-ink text-white py-3.5 rounded-full text-sm uppercase tracking-[0.18em] shadow-soft hover:bg-purple-800 transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? <FaSpinner className="animate-spin" /> : "Register"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Already have an account?{" "}
            <Link
              to="/customer/login"
              className="text-pink-600 hover:underline"
            >
              Login here
            </Link>
          </p>
        </div>
      </div>
    </AuthShell>
  );
}
