import React, { useEffect, useMemo, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchCustomers = async () => {
    const token = sessionStorage.getItem("auth-token");
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/api/admin/customers`, {
        headers: { "auth-token": token || "" },
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.customers)) {
        setCustomers(data.customers);
      } else {
        setError(data.message || "Failed to load customers.");
      }
    } catch {
      setError("Server error while loading customers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete customer "${name}"?`)) {
      return;
    }

    setMessage("");
    setError("");
    const token = sessionStorage.getItem("auth-token");
    try {
      const res = await fetch(`${API_URL}/api/admin/customers/${id}`, {
        method: "DELETE",
        headers: { "auth-token": token || "" },
      });
      const data = await res.json();
      if (data.success) {
        setCustomers((prev) => prev.filter((c) => c._id !== id));
        setMessage(`Customer "${name}" removed successfully.`);
      } else {
        setError(data.message || "Could not delete customer.");
      }
    } catch {
      setError("Server error while deleting customer.");
    }
  };

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        (c.name || "").toLowerCase().includes(q) ||
        (c.email || "").toLowerCase().includes(q) ||
        (c.city || "").toLowerCase().includes(q)
    );
  }, [customers, search]);

  return (
    <div className="bg-white p-6 sm:p-8 rounded-4xl shadow-sm border border-[#E7E5E4]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C2410C] mb-1">
            Directory
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#18181B]">
            Manage Customers
          </h1>
          <p className="text-sm text-[#71717A] mt-1">
            View, search, and manage registered shopper accounts.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, or city..."
            className="h-10 px-4 bg-[#FAF9F6] border border-[#E7E5E4] rounded-full text-sm text-[#18181B] outline-none focus:border-[#18181B] focus:bg-white transition-all w-full sm:w-64"
          />
          <span className="px-3.5 py-2 rounded-full bg-[#F2F0EC] border border-[#E7E5E4] text-xs font-semibold text-[#52525B] whitespace-nowrap">
            {customers.length} total
          </span>
        </div>
      </div>

      {/* Inline Feedback Banners */}
      {message && (
        <div className="mb-5 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium">
          {message}
        </div>
      )}
      {error && (
        <div className="mb-5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
          {error}
        </div>
      )}

      {/* Table / Loading / Empty States */}
      {loading ? (
        <div className="py-16 text-center space-y-3">
          <div className="w-7 h-7 border-2 border-[#E7E5E4] border-t-[#C2410C] rounded-full animate-spin mx-auto" />
          <p className="text-sm text-[#71717A]">Loading customers...</p>
        </div>
      ) : filteredCustomers.length === 0 ? (
        <div className="py-16 text-center bg-[#FAF9F6] rounded-2xl border border-[#E7E5E4] text-sm text-[#71717A]">
          {search
            ? `No customers match "${search}".`
            : "No registered customers found."}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E7E5E4] text-[#71717A] text-[11px] font-bold uppercase tracking-wider">
                <th className="py-3.5 pr-4">Customer</th>
                <th className="py-3.5 pr-4">Email</th>
                <th className="py-3.5 pr-4">City / Location</th>
                <th className="py-3.5 pr-4">Role</th>
                <th className="py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2F0EC]">
              {filteredCustomers.map((cust) => (
                <tr
                  key={cust._id}
                  className="hover:bg-[#FAF9F6] transition-colors"
                >
                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#18181B] text-[#FAF9F6] flex items-center justify-center text-xs font-bold shrink-0">
                        {(cust.name || "?").charAt(0).toUpperCase()}
                      </div>
                      <span className="font-semibold text-[#18181B]">
                        {cust.name}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 pr-4 text-[#52525B]">{cust.email}</td>
                  <td className="py-4 pr-4 text-[#52525B]">
                    {cust.city || "Lahore"}
                  </td>
                  <td className="py-4 pr-4">
                    <span className="px-2.5 py-1 rounded-full bg-[#F2F0EC] border border-[#E7E5E4] text-[11px] font-semibold text-[#52525B] capitalize">
                      {cust.role || "customer"}
                    </span>
                  </td>
                  <td className="py-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(cust._id, cust.name)}
                      className="px-3.5 py-1.5 rounded-full bg-red-50 hover:bg-[#C2410C] text-red-700 hover:text-white border border-red-200 hover:border-[#C2410C] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Customers;
