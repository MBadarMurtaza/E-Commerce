import React, { useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

const HERO_IMG =
  "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&q=80";

const CITIES = [
  "Lahore",
  "Karachi",
  "Islamabad",
  "Rawalpindi",
  "Faisalabad",
  "Multan",
  "Peshawar",
  "Quetta",
];

function LoginSignup() {
  const [mode, setMode] = useState("Login"); // "Login" | "Sign up"
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    city: "Lahore",
  });

  const changeHandler = (e) => {
    setError("");
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.email.trim() || !formData.password.trim()) {
      setError("Please enter both your email and password.");
      return;
    }

    if (!isAdminMode && mode === "Sign up") {
      if (!formData.name.trim()) {
        setError("Please enter your full name.");
        return;
      }
      if (formData.password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }
      if (!agreed) {
        setError("Please agree to the Terms of Use & Privacy Policy.");
        return;
      }
    }

    setLoading(true);
    try {
      let url = `${API_URL}/login`;
      let payload = {
        email: formData.email.trim(),
        password: formData.password,
      };
      let redirectTo = "/";
      let fallbackRole = "customer";

      if (isAdminMode) {
        url = `${API_URL}/admin/login`;
        redirectTo = "/admin/listproduct";
        fallbackRole = "admin";
      } else if (mode === "Sign up") {
        url = `${API_URL}/signup`;
        payload = {
          ...formData,
          name: formData.name.trim(),
          email: formData.email.trim(),
        };
      }

      const response = await fetch(url, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (data.success) {
        // Clear any leftover old localStorage tokens
        localStorage.removeItem("auth-token");
        localStorage.removeItem("user-role");

        // Store session in sessionStorage (auto-cleared when tab/browser closes)
        sessionStorage.setItem("auth-token", data.token);
        sessionStorage.setItem(
          "user-role",
          isAdminMode ? "admin" : data.role || fallbackRole
        );

        window.location.replace(redirectTo);
      } else {
        setError(
          data.message || "Authentication failed. Please check your details."
        );
      }
    } catch (err) {
      console.error("Auth error:", err);
      setError(
        "Unable to reach the server. Please make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (nextMode) => {
    setError("");
    setMode(nextMode);
  };

  const toggleAdminMode = () => {
    setError("");
    setIsAdminMode(!isAdminMode);
    setMode("Login");
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#E7E5E4] rounded-4xl shadow-xl overflow-hidden">
        {/* Left Editorial Image Panel (Desktop) */}
        <div className="hidden lg:flex lg:col-span-6 relative bg-[#18181B] flex-col justify-between p-10 text-[#FAF9F6] overflow-hidden">
          <img
            src={HERO_IMG}
            alt="Shopper Editorial Fashion"
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-linear-to-t from-[#18181B] via-[#18181B]/40 to-transparent" />

          <div className="relative z-10 flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#C2410C]" />
            <span className="text-xl font-extrabold tracking-tight">
              SHOPPER
            </span>
          </div>

          <div className="relative z-10 space-y-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FDBA74]">
              {isAdminMode ? "Admin Portal" : "Member Access"}
            </p>
            <h2 className="text-3xl font-extrabold leading-tight tracking-tight">
              {isAdminMode
                ? "Manage your store with clarity."
                : "Quiet luxury, tailored for everyday."}
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed max-w-sm">
              {isAdminMode
                ? "Sign in to manage products, categories, orders, payments, and live analytics."
                : "Access your saved bag, track orders in real time, and get early access to new seasonal drops."}
            </p>

            {!isAdminMode && (
              <div className="flex items-center gap-5 pt-3 text-xs text-zinc-300 border-t border-white/15">
                <span>250+ Styles</span>
                <span>·</span>
                <span>Fast Delivery</span>
                <span>·</span>
                <span>30-Day Returns</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-center">
          {/* Mobile Brand Header */}
          <div className="flex lg:hidden items-center justify-center gap-2 mb-6">
            <span className="w-2 h-2 rounded-full bg-[#C2410C]" />
            <span className="text-xl font-extrabold tracking-tight text-[#18181B]">
              SHOPPER
            </span>
          </div>

          <div className="mb-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C2410C] mb-1">
              {isAdminMode
                ? "Restricted Access"
                : mode === "Login"
                ? "Welcome Back"
                : "Create Account"}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#18181B] tracking-tight">
              {isAdminMode
                ? "Admin Sign In"
                : mode === "Login"
                ? "Sign in to Shopper"
                : "Join Shopper"}
            </h1>
            <p className="text-sm text-[#71717A] mt-1">
              {isAdminMode
                ? "Enter your administrator credentials to continue."
                : mode === "Login"
                ? "Enter your details to access your account."
                : "Fill in your details below to start shopping."}
            </p>
          </div>

          {/* Inline Error Banner */}
          {error && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isAdminMode && mode === "Sign up" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#52525B] uppercase tracking-wider mb-1.5">
                    Full Name
                  </label>
                  <input
                    name="name"
                    value={formData.name}
                    onChange={changeHandler}
                    type="text"
                    placeholder="Ayesha Khan"
                    className="h-12 w-full px-4 bg-[#FAF9F6] border border-[#E7E5E4] rounded-xl outline-none text-[#18181B] text-sm focus:border-[#18181B] focus:bg-white transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#52525B] uppercase tracking-wider mb-1.5">
                    City
                  </label>
                  <select
                    name="city"
                    value={formData.city}
                    onChange={changeHandler}
                    className="h-12 w-full px-4 bg-[#FAF9F6] border border-[#E7E5E4] rounded-xl outline-none text-[#18181B] text-sm focus:border-[#18181B] focus:bg-white transition-all"
                  >
                    {CITIES.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#52525B] uppercase tracking-wider mb-1.5">
                {isAdminMode ? "Admin Email" : "Email Address"}
              </label>
              <input
                name="email"
                value={formData.email}
                onChange={changeHandler}
                type="email"
                placeholder={isAdminMode ? "admin@shop.pk" : "you@example.com"}
                className="h-12 w-full px-4 bg-[#FAF9F6] border border-[#E7E5E4] rounded-xl outline-none text-[#18181B] text-sm focus:border-[#18181B] focus:bg-white transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#52525B] uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  name="password"
                  value={formData.password}
                  onChange={changeHandler}
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="h-12 w-full pl-4 pr-16 bg-[#FAF9F6] border border-[#E7E5E4] rounded-xl outline-none text-[#18181B] text-sm focus:border-[#18181B] focus:bg-white transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#71717A] hover:text-[#18181B] cursor-pointer"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {!isAdminMode && mode === "Sign up" && (
              <label className="flex items-start gap-2.5 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#C2410C] rounded cursor-pointer"
                />
                <span className="text-xs text-[#52525B] leading-relaxed">
                  I agree to the{" "}
                  <span className="text-[#18181B] font-semibold underline underline-offset-2">
                    Terms of Use
                  </span>{" "}
                  and{" "}
                  <span className="text-[#18181B] font-semibold underline underline-offset-2">
                    Privacy Policy
                  </span>
                  .
                </span>
              </label>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 mt-2 bg-[#18181B] hover:bg-[#C2410C] disabled:bg-zinc-400 text-[#FAF9F6] text-sm font-semibold rounded-full shadow-sm transition-colors duration-300 cursor-pointer"
            >
              {loading
                ? "Please wait..."
                : isAdminMode
                ? "Sign In as Admin"
                : mode === "Login"
                ? "Sign In"
                : "Create Account"}
            </button>
          </form>

          {/* Switch between Login / Sign up */}
          {!isAdminMode && (
            <p className="mt-6 text-center text-sm text-[#52525B]">
              {mode === "Sign up" ? (
                <>
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => switchMode("Login")}
                    className="text-[#C2410C] font-semibold hover:underline cursor-pointer"
                  >
                    Sign in
                  </button>
                </>
              ) : (
                <>
                  Don&apos;t have an account?{" "}
                  <button
                    type="button"
                    onClick={() => switchMode("Sign up")}
                    className="text-[#C2410C] font-semibold hover:underline cursor-pointer"
                  >
                    Create one
                  </button>
                </>
              )}
            </p>
          )}

          {/* Admin / Customer Mode Toggle */}
          <div className="mt-6 pt-5 border-t border-[#E7E5E4]">
            <button
              type="button"
              onClick={toggleAdminMode}
              className="w-full h-11 bg-white border border-[#D6D3D1] hover:border-[#18181B] text-[#18181B] text-sm font-semibold rounded-full transition-colors cursor-pointer"
            >
              {isAdminMode ? "← Back to Customer Login" : "Admin Portal Login"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginSignup;
