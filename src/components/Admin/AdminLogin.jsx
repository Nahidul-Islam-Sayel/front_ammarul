import { useState } from "react";
import { useNavigate } from "react-router-dom";

const AdminLogin = () => {
  const navigate = useNavigate();
  const [checkadminlogin, setCheckAdminLogin] = useState(false);
  const [adminCredentials, setAdminCredentials] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setAdminCredentials((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "https://api.ammarulhoque.com/SingUpAdmin/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(adminCredentials),
        },
      );

      const data = await response.json();

      if (data.message === "Login successful!") {
        localStorage.setItem("access_token", data.access_token);
        localStorage.setItem("AdminLogin", true);
        setCheckAdminLogin(true);
        navigate("/adminhome");
      } else {
        setError(data.error || "Invalid credentials");
      }
    } catch (err) {
      setError("Something went wrong, please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-green-50 via-white to-yellow-50 px-4">
      <div className="w-full max-w-md">
        {/* Decorative elements */}
        <div className="relative">
          <div className="absolute -top-8 -left-8 w-24 h-24 bg-green-100 rounded-full opacity-50 blur-xl"></div>
          <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-yellow-100 rounded-full opacity-50 blur-xl"></div>

          {/* Main card */}
          <div className="relative bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl p-8 md:p-10">
            {/* Badge */}
            <div className="flex justify-center mb-6">
              <div className="inline-block px-4 py-2 bg-green-50 rounded-full">
                <span className="text-sm font-semibold text-green-700">
                  Admin Portal
                </span>
              </div>
            </div>

            {/* Title */}
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 text-center mb-2">
              Welcome Back
            </h2>
            <p className="text-gray-500 text-center mb-8">
              Sign in to access your dashboard
            </p>

            {/* Error message */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
                <p className="text-red-600 text-sm text-center">{error}</p>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  id="email"
                  value={adminCredentials.email}
                  onChange={handleChange}
                  className="w-full rounded-xl border-2 border-gray-200 px-4 py-3 text-gray-700 transition-all focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200"
                  placeholder="admin@example.com"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  id="password"
                  value={adminCredentials.password}
                  onChange={handleChange}
                  className="w-full rounded-xl border-2 border-gray-200 px-4 py-3 text-gray-700 transition-all focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200"
                  placeholder="••••••••"
                  required
                />
              </div>

              <button
                type="submit"
                className={`w-full rounded-xl px-6 py-4 text-white font-semibold text-lg shadow-lg transition-all transform ${
                  loading
                    ? "bg-green-400 cursor-not-allowed"
                    : "bg-green-600 hover:bg-green-700 hover:shadow-xl hover:-translate-y-0.5"
                }`}
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg
                      className="animate-spin h-5 w-5"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Signing in...
                  </span>
                ) : (
                  "Sign In"
                )}
              </button>
            </form>

            {/* Footer stats/info */}
            <div className="mt-8 pt-6 border-t border-gray-100">
              <div className="flex justify-center gap-8 text-center">
                <div>
                  <div className="text-lg font-bold text-green-600">Secure</div>
                  <div className="text-xs text-gray-500">Access</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-green-600">24/7</div>
                  <div className="text-xs text-gray-500">Available</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-green-600">
                    Protected
                  </div>
                  <div className="text-xs text-gray-500">Data</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
