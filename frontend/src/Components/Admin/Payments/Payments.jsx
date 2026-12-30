import React, { useEffect, useMemo, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

const STATUS_BADGE = {
  pending: "bg-amber-50 text-amber-700 border border-amber-200",
  paid: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  completed: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  failed: "bg-red-50 text-red-700 border border-red-200",
  refunded: "bg-[#F2F0EC] text-[#52525B] border border-[#E7E5E4]",
};

// Payments are recorded when the order is placed
const orderTime = (p) => new Date(p.orderId?.createdAt || p.paidAt || 0).getTime();

function Payments() {
  const [payments, setPayments] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPayments = async () => {
      const token = sessionStorage.getItem("auth-token");
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`${API_URL}/api/admin/payments`, {
          headers: { "auth-token": token || "" },
        });
        const data = await res.json();
        if (data.success && Array.isArray(data.payments)) {
          setPayments(data.payments);
        } else {
          setError(data.message || "Failed to load payments.");
        }
      } catch {
        setError("Server error while loading payments.");
      } finally {
        setLoading(false);
      }
    };
    fetchPayments();
  }, []);

  const updateStatus = async (id, newStatus) => {
    setMessage("");
    setError("");
    const token = sessionStorage.getItem("auth-token");
    try {
      const res = await fetch(
        `${API_URL}/api/admin/payments/${id}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "auth-token": token || "",
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );
      const data = await res.json();
      if (data.success) {
        setPayments((prev) =>
          prev.map((p) => (p._id === id ? { ...p, status: data.payment.status } : p))
        );
        setMessage(
          `Payment #${id.slice(-6).toUpperCase()} updated to ${newStatus}.`
        );
      } else {
        setError(data.message || "Failed to update payment status.");
      }
    } catch {
      setError("Server error while updating payment.");
    }
  };

  const totalCollected = useMemo(
    () =>
      payments
        .filter((p) => p.status === "paid" || p.status === "completed")
        .reduce((sum, p) => sum + Number(p.amount || 0), 0),
    [payments]
  );

  const filteredPayments = useMemo(() => {
    const q = search.trim().toLowerCase();
    const newestFirst = [...payments].sort((a, b) => orderTime(b) - orderTime(a));
    return newestFirst.filter((p) => {
      const matchesStatus =
        statusFilter === "all" || p.status === statusFilter;
      const matchesSearch =
        !q ||
        p._id.toLowerCase().includes(q) ||
        (p.orderId?.userId?.name || "").toLowerCase().includes(q) ||
        (p.orderId?.userId?.email || "").toLowerCase().includes(q) ||
        (p.method || "").toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [payments, search, statusFilter]);

  return (
    <div className="bg-white p-6 sm:p-8 rounded-4xl shadow-sm border border-[#E7E5E4]">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C2410C] mb-1">
            Transactions
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#18181B]">
            Payments & Transactions
          </h1>
          <p className="text-sm text-[#71717A] mt-1">
            Monitor collected revenue and manage payment statuses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, customer, or method..."
            className="h-10 px-4 bg-[#FAF9F6] border border-[#E7E5E4] rounded-full text-sm text-[#18181B] outline-none focus:border-[#18181B] focus:bg-white transition-all w-full sm:w-60"
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 px-4 bg-[#FAF9F6] border border-[#E7E5E4] rounded-full text-sm font-medium text-[#18181B] outline-none focus:border-[#18181B] cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>

          <span className="px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-700 whitespace-nowrap">
            Paid Total: ${totalCollected.toFixed(2)}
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
          <p className="text-sm text-[#71717A]">Loading payments...</p>
        </div>
      ) : filteredPayments.length === 0 ? (
        <div className="py-16 text-center bg-[#FAF9F6] rounded-2xl border border-[#E7E5E4] text-sm text-[#71717A]">
          {search || statusFilter !== "all"
            ? "No payments match your current filters."
            : "No payment records found."}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E7E5E4] text-[#71717A] text-[11px] font-bold uppercase tracking-wider">
                <th className="py-3.5 pr-4">Payment ID</th>
                <th className="py-3.5 pr-4">Customer</th>
                <th className="py-3.5 pr-4">Method</th>
                <th className="py-3.5 pr-4">Amount</th>
                <th className="py-3.5 pr-4">Date</th>
                <th className="py-3.5 pr-4">Status</th>
                <th className="py-3.5 text-right">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2F0EC]">
              {filteredPayments.map((p) => (
                <tr
                  key={p._id}
                  className="hover:bg-[#FAF9F6] transition-colors"
                >
                  <td className="py-4 pr-4">
                    <span className="px-2.5 py-1 rounded-full bg-[#F2F0EC] border border-[#E7E5E4] font-mono text-xs text-[#52525B]">
                      #{p._id.slice(-6).toUpperCase()}
                    </span>
                  </td>
                  <td className="py-4 pr-4">
                    <p className="font-semibold text-[#18181B]">
                      {p.orderId?.userId?.name || "—"}
                    </p>
                    <p className="text-xs text-[#71717A]">
                      {p.orderId?.userId?.email || ""}
                    </p>
                  </td>
                  <td className="py-4 pr-4">
                    <span className="px-2.5 py-1 rounded-full bg-[#F2F0EC] border border-[#E7E5E4] text-[11px] font-semibold text-[#52525B] capitalize">
                      {(p.method || "card").replace("_", " ")}
                    </span>
                  </td>
                  <td className="py-4 pr-4 font-bold text-[#18181B]">
                    ${Number(p.amount || 0).toFixed(2)}
                  </td>
                  <td className="py-4 pr-4 text-[#71717A]">
                    {new Date(orderTime(p)).toLocaleString()}
                  </td>
                  <td className="py-4 pr-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize ${
                        STATUS_BADGE[p.status] ||
                        "bg-[#F2F0EC] text-[#52525B] border border-[#E7E5E4]"
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="py-4 text-right">
                    <select
                      value={p.status === "completed" ? "paid" : p.status}
                      onChange={(e) => updateStatus(p._id, e.target.value)}
                      className="px-3 py-1.5 bg-[#FAF9F6] border border-[#E7E5E4] rounded-full text-xs font-medium text-[#18181B] outline-none focus:border-[#18181B] cursor-pointer transition-colors"
                    >
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                      <option value="failed">Failed</option>
                      <option value="refunded">Refunded</option>
                    </select>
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

export default Payments;