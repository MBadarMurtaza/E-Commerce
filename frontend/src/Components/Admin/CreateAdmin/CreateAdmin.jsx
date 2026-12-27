import React, { useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

function CreateAdmin() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const changeHandler = (e) => {
    setError("");
    setMessage("");
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    const token = sessionStorage.getItem("auth-token");
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/admin/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "auth-token": token || "",
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setMessage(`New admin account created for ${data.email}`);
        setFormData({ name: "", email: "", password: "" });
      } else {
        setError(data.message || "Failed to create admin.");
      }
    } catch {
      setError("Server error while creating admin.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto">
      <div className="bg-white border border-[#E7E5E4] rounded-4xl shadow-sm p-6 sm:p-10">
        {/* Header */}
        <div className="mb-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C2410C] mb-1">
            Access Control
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#18181B]">
            Create New Admin
          </h1>
          <p className="text-sm text-[#71717A] mt-1">
            Grant full dashboard access to a new administrator account.
          </p>
        </div>

        {/* Inline Feedback Banners */}
        {message && (
          <div className="mb-6 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium">
            {message}
          </div>
        )}
        {error && (
          <div className="mb-6 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleCreateAdmin} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#52525B] mb-1.5">
              Admin Name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={changeHandler}
              required
              placeholder="e.g. Second Admin"
              className="h-12 w-full px-4 bg-[#FAF9F6] border border-[#E7E5E4] rounded-xl text-sm text-[#18181B] outline-none focus:border-[#18181B] focus:bg-white transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#52525B] mb-1.5">
              Admin Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={changeHandler}
              required
              placeholder="admin2@shop.pk"
              className="h-12 w-full px-4 bg-[#FAF9F6] border border-[#E7E5E4] rounded-xl text-sm text-[#18181B] outline-none focus:border-[#18181B] focus:bg-white transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#52525B] mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={changeHandler}
                required
                placeholder="Enter a strong password"
                className="h-12 w-full pl-4 pr-16 bg-[#FAF9F6] border border-[#E7E5E4] rounded-xl text-sm text-[#18181B] outline-none focus:border-[#18181B] focus:bg-white transition-all"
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

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 mt-2 rounded-full bg-[#18181B] hover:bg-[#C2410C] disabled:bg-zinc-400 text-[#FAF9F6] text-sm font-semibold shadow-sm transition-colors duration-300 cursor-pointer"
          >
            {loading ? "Creating Account..." : "Create Admin Account"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreateAdmin;
