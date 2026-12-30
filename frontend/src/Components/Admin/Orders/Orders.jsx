import React, { useEffect, useMemo, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

const STATUS_STYLES = {
  pending: "bg-amber-50 text-amber-700 border border-amber-200",
  paid: "bg-blue-50 text-blue-700 border border-blue-200",
  shipped: "bg-purple-50 text-purple-700 border border-purple-200",
  delivered: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  cancelled: "bg-red-50 text-red-700 border border-red-200",
};

function Orders() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchOrders = async () => {
    const token = sessionStorage.getItem("auth-token");
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/api/admin/orders`, {
        headers: { "auth-token": token || "" },
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.orders)) {
        setOrders(data.orders);
      } else {
        setError(data.message || "Failed to load orders.");
      }
    } catch {
      setError("Server error while loading orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    setMessage("");
    setError("");
    const token = sessionStorage.getItem("auth-token");
    try {
      const res = await fetch(
        `${API_URL}/api/admin/orders/${orderId}/status`,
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
        setOrders((prev) =>
          prev.map((o) =>
            o._id === orderId ? { ...o, status: newStatus } : o
          )
        );
        setMessage(
          `Order #${orderId.slice(-6).toUpperCase()} updated to ${newStatus}.`
        );
      } else {
        setError(data.message || "Could not update status.");
      }
    } catch {
      setError("Server error while updating status.");
    }
  };

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus =
        statusFilter === "all" || order.status === statusFilter;
      const matchesSearch =
        !q ||
        order._id.toLowerCase().includes(q) ||
        (order.userId?.name || "").toLowerCase().includes(q) ||
        (order.userId?.email || "").toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [orders, search, statusFilter]);

  return (
    <div className="bg-white p-6 sm:p-8 rounded-4xl shadow-sm border border-[#E7E5E4]">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C2410C] mb-1">
            Fulfillment
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#18181B]">
            Manage Orders
          </h1>
          <p className="text-sm text-[#71717A] mt-1">
            Track customer purchases and update delivery statuses in real time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order ID or customer..."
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
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <span className="px-3.5 py-2 rounded-full bg-[#F2F0EC] border border-[#E7E5E4] text-xs font-semibold text-[#52525B] whitespace-nowrap">
            {orders.length} total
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
          <p className="text-sm text-[#71717A]">Loading orders...</p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="py-16 text-center bg-[#FAF9F6] rounded-2xl border border-[#E7E5E4] text-sm text-[#71717A]">
          {search || statusFilter !== "all"
            ? "No orders match your current filters."
            : "No orders have been placed yet."}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E7E5E4] text-[#71717A] text-[11px] font-bold uppercase tracking-wider">
                <th className="py-3.5 pr-4">Order ID</th>
                <th className="py-3.5 pr-4">Customer</th>
                <th className="py-3.5 pr-4">Deliver To</th>
                <th className="py-3.5 pr-4">Items</th>
                <th className="py-3.5 pr-4">Total</th>
                <th className="py-3.5 pr-4">Date</th>
                <th className="py-3.5 pr-4">Status</th>
                <th className="py-3.5 text-right">Update Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2F0EC]">
              {filteredOrders.map((order) => (
                <tr
                  key={order._id}
                  className="hover:bg-[#FAF9F6] transition-colors"
                >
                  <td className="py-4 pr-4">
                    <span className="px-2.5 py-1 rounded-full bg-[#F2F0EC] border border-[#E7E5E4] font-mono text-xs text-[#52525B]">
                      #{order._id.slice(-6).toUpperCase()}
                    </span>
                  </td>
                  <td className="py-4 pr-4">
                    <p className="font-semibold text-[#18181B]">
                      {order.userId?.name || "Deleted User"}
                    </p>
                    <p className="text-xs text-[#71717A]">
                      {order.userId?.email || "—"}
                    </p>
                  </td>
                  <td className="py-4 pr-4 text-[#52525B] min-w-48">
                    {order.delivery?.address ? (
                      <>
                        <p>{order.delivery.address}, {order.delivery.city}</p>
                        <p className="text-xs text-[#71717A]">{order.delivery.phone}</p>
                      </>
                    ) : (
                      "Not provided"
                    )}
                  </td>
                  <td className="py-4 pr-4 text-[#52525B]">
                    {order.items?.length || 0} item(s)
                  </td>
                  <td className="py-4 pr-4 font-bold text-[#18181B]">
                    ${Number(order.totalAmount).toFixed(2)}
                  </td>
                  <td className="py-4 pr-4 text-[#71717A]">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-4 pr-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize ${
                        STATUS_STYLES[order.status] ||
                        "bg-[#F2F0EC] text-[#52525B] border border-[#E7E5E4]"
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="py-4 text-right">
                    <select
                      value={order.status}
                      disabled={order.status === "cancelled"}
                      onChange={(e) =>
                        handleStatusChange(order._id, e.target.value)
                      }
                      className="px-3 py-1.5 bg-[#FAF9F6] border border-[#E7E5E4] rounded-full text-xs font-medium text-[#18181B] outline-none focus:border-[#18181B] cursor-pointer transition-colors"
                    >
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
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

export default Orders;