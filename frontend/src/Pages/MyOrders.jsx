import React, { useCallback, useContext, useEffect, useState } from "react";
import { ShopContext } from "../Context/ShopContext";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";
const STEPS = ["Order placed", "Confirmed", "Shipped", "Delivered"];
const STEP_OF = { pending: 0, paid: 1, shipped: 2, delivered: 3 };
const METHODS = { card: "Card", cod: "Cash on delivery", bank_transfer: "Bank transfer" };

function OrderDetails({ order }) {
  const { all_product = [] } = useContext(ShopContext);

  return (
    <div className="mt-5 pt-5 border-t border-[#E7E5E4] text-sm text-[#52525B]">
      <ul className="space-y-3">
        {order.items.map((item) => {
          const product = all_product.find((p) => p.id === item.productId);
          return (
            <li key={item._id} className="flex items-center gap-3">
              {product ? (
                <img src={product.image} alt={item.name} className="shrink-0 w-14 h-14 rounded-lg object-cover" />
              ) : (
                <div className="shrink-0 w-14 h-14 rounded-lg bg-[#F2F0EC]" />
              )}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-[#18181B]">{item.name}</p>
                <p className="text-xs capitalize">
                  {item.category} · ${item.unitPrice.toFixed(2)} × {item.qty}
                </p>
              </div>
              <p className="font-semibold text-[#18181B]">${(item.unitPrice * item.qty).toFixed(2)}</p>
            </li>
          );
        })}
      </ul>

      <dl className="mt-5 grid grid-cols-2 gap-y-2 border-t border-[#E7E5E4] pt-4">
        <dt>Placed on</dt>
        <dd className="text-right">{new Date(order.createdAt).toLocaleString()}</dd>
        <dt>Payment method</dt>
        <dd className="text-right">{METHODS[order.payment?.method] || "Not recorded"}</dd>
        <dt>Payment status</dt>
        <dd className="text-right capitalize">{order.payment?.status || "Not recorded"}</dd>
        <dt>Phone</dt>
        <dd className="text-right">{order.delivery?.phone || "Not provided"}</dd>
        <dt>Delivery address</dt>
        <dd className="text-right">
          {order.delivery?.address ? `${order.delivery.address}, ${order.delivery.city}` : "Not provided"}
        </dd>
        <dt className="font-bold text-[#18181B]">Total</dt>
        <dd className="text-right font-bold text-[#18181B]">${order.totalAmount.toFixed(2)}</dd>
      </dl>
    </div>
  );
}

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [openId, setOpenId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/orders/my`, {
        headers: { "auth-token": sessionStorage.getItem("auth-token") || "" },
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message || data.error);
      setOrders(data.orders);
      setError("");
    } catch (err) {
      setError(err.message || "Could not load your orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
    // Check for status changes made by the admin
    const timer = setInterval(loadOrders, 30000);
    return () => clearInterval(timer);
  }, [loadOrders]);

  const cancelOrder = async (id) => {
    if (!window.confirm("Cancel this order?")) return;
    try {
      const res = await fetch(`${API_URL}/api/orders/my/${id}/cancel`, {
        method: "PUT",
        headers: { "auth-token": sessionStorage.getItem("auth-token") || "" },
      });
      const data = await res.json();
      if (!data.success) window.alert(data.message || "Could not cancel the order.");
    } catch {
      window.alert("Could not cancel the order. Please try again.");
    }
    loadOrders();
  };

  const toggleTracking = (id) => {
    setOpenId(openId === id ? null : id);
    loadOrders();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 min-h-[60vh]">
      <h1 className="text-3xl font-extrabold text-[#18181B] mb-6">My Orders</h1>

      {error && <p className="mb-4 text-sm text-red-700">{error}</p>}
      {loading && <p className="text-sm text-[#71717A]">Loading your orders...</p>}
      {!loading && !error && orders.length === 0 && (
        <p className="text-sm text-[#71717A]">You have not placed any orders yet.</p>
      )}

      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order._id} className="bg-white border border-[#E7E5E4] rounded-2xl p-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 min-w-0 cursor-pointer" onClick={() => toggleTracking(order._id)}>
                <p className="font-bold text-[#18181B]">Order #{order._id.slice(-6).toUpperCase()}</p>
                <p className="text-xs text-[#71717A]">
                  {new Date(order.createdAt).toLocaleDateString()} · ${Number(order.totalAmount).toFixed(2)}
                </p>
                <p className="text-sm text-[#52525B] mt-1">
                  {order.items.map((item) => `${item.name} × ${item.qty}`).join(", ")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleTracking(order._id)}
                className="shrink-0 w-32 py-2 rounded-full bg-[#18181B] hover:bg-[#C2410C] text-white text-xs font-semibold cursor-pointer"
              >
                {openId === order._id ? "Hide" : "Track Order"}
              </button>
            </div>

            {openId === order._id &&
              (order.status === "cancelled" ? (
                <p className="mt-4 text-sm font-semibold text-red-700">This order has been cancelled.</p>
              ) : (
                <div className="mt-5 grid grid-cols-4 gap-2">
                  {STEPS.map((step, i) => {
                    const done = i <= (STEP_OF[order.status] ?? 0);
                    return (
                      <div key={step} className="text-center">
                        <div className={`h-2 rounded-full ${done ? "bg-[#C2410C]" : "bg-[#E7E5E4]"}`} />
                        <p className={`mt-2 text-xs ${done ? "font-semibold text-[#18181B]" : "text-[#A8A29E]"}`}>
                          {step}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ))}

            {openId === order._id && <OrderDetails order={order} />}
            {openId === order._id && ["pending", "paid"].includes(order.status) && (
              <div className="mt-4 text-right">
                <button
                  type="button"
                  onClick={() => cancelOrder(order._id)}
                  className="px-5 py-2 rounded-full border border-red-200 bg-red-50 text-red-700 hover:bg-red-700 hover:text-white text-xs font-semibold cursor-pointer"
                >
                  Cancel Order
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default MyOrders;