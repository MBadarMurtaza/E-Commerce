import React, { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { ShopContext } from "../../Context/ShopContext";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&q=80";

function CartItems() {
  const { all_product, cartItems, addToCart, removeFromCart, deleteFromCart } =
    useContext(ShopContext);
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [delivery, setDelivery] = useState({ phone: "", address: "", city: "" });
  const [promoCode, setPromoCode] = useState("");
  const [promoNote, setPromoNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successOrder, setSuccessOrder] = useState(null);

  const itemsInCart = all_product.filter((item) => (cartItems[item.id] || 0) > 0);

  const subtotal = itemsInCart.reduce((total, item) => {
    const quantity = cartItems[item.id] || 0;
    return total + item.new_price * quantity;
  }, 0);

  const handlePromoSubmit = (e) => {
    e.preventDefault();
    const trimmed = promoCode.trim().toUpperCase();
    if (!trimmed) {
      setPromoNote("Please enter a promo code.");
      return;
    }
    setPromoNote(`Code "${trimmed}" noted — discounts apply at final billing.`);
  };

  const handleCheckout = async () => {
    setError("");
    const token = sessionStorage.getItem("auth-token");
    if (!token) {
      setError("Please log in first to place an order.");
      setTimeout(() => window.location.replace("/login"), 1200);
      return;
    }

    const items = itemsInCart.map((item) => ({
      productId: item.id,
      qty: cartItems[item.id],
    }));

    if (items.length === 0) return;

    if (
      !/^\+?[0-9\s-]{10,15}$/.test(delivery.phone.trim()) ||
      delivery.address.trim().length < 10 ||
      !delivery.city.trim()
    ) {
      setError("Please enter a valid phone number, full address and city.");
      window.scrollTo(0, 0);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "auth-token": token,
        },
        body: JSON.stringify({ items, paymentMethod, delivery }),
      });

      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        setError(
          `Order endpoint returned ${response.status} (${response.statusText}). Make sure POST /api/orders is registered on your backend server.`
        );
        return;
      }

      const data = await response.json();

      if (response.ok && data.success && data.order) {
        setSuccessOrder(data.order);
        setTimeout(() => window.location.replace("/"), 2200);
      } else {
        setError(data.message || "Checkout failed. Please try again.");
      }
    } catch (err) {
      console.error("Checkout error:", err);
      setError("Server error during checkout. Please check that the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleImgError = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = FALLBACK_IMAGE;
  };

  if (successOrder) {
    return (
      <section className="w-full min-h-[70vh] bg-[#FAF9F6] flex items-center justify-center px-4 py-16">
        <div className="max-w-lg w-full bg-white border border-[#E7E5E4] rounded-4xl shadow-sm p-8 sm:p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto text-xl font-bold">
            ✓
          </div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C2410C]">
            Order Confirmed
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#18181B]">
            Thank You for Your Order
          </h1>
          <p className="text-sm text-[#52525B]">
            Order ID:{" "}
            <span className="font-mono font-semibold text-[#18181B]">
              #{String(successOrder._id).slice(-6).toUpperCase()}
            </span>
          </p>
          <p className="text-base font-bold text-[#18181B]">
            Total Paid: ${Number(successOrder.totalAmount || subtotal).toFixed(2)}
          </p>
          <p className="text-xs text-[#71717A] pt-2">
            Redirecting you back to the storefront...
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full min-h-[calc(100vh-80px)] bg-[#FAF9F6] py-10 sm:py-16 px-4 sm:px-6 lg:px-12">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8 pb-5 border-b border-[#E7E5E4]">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C2410C] mb-1">
              Shopping Bag
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#18181B]">
              Your Cart
            </h1>
          </div>
          <Link
            to="/"
            className="text-sm font-semibold text-[#18181B] hover:text-[#C2410C] transition-colors w-fit"
          >
            ← Continue Shopping
          </Link>
        </div>

        {/* Inline Error Banner */}
        {error && (
          <div className="mb-6 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
            {error}
          </div>
        )}

        {/* Empty State */}
        {itemsInCart.length === 0 ? (
          <div className="bg-white border border-[#E7E5E4] rounded-4xl shadow-sm py-20 px-6 text-center space-y-4">
            <h2 className="text-2xl font-bold text-[#18181B]">
              Your cart is empty
            </h2>
            <p className="text-sm text-[#71717A] max-w-md mx-auto">
              Looks like you haven’t added anything yet. Explore our latest
              collections to find your next favorite piece.
            </p>
            <div className="pt-2">
              <Link
                to="/"
                className="inline-flex items-center px-8 py-3.5 rounded-full bg-[#18181B] hover:bg-[#C2410C] text-[#FAF9F6] text-sm font-semibold transition-colors duration-300"
              >
                Explore Collection →
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Left: Cart Items List */}
            <div className="lg:col-span-2 bg-white border border-[#E7E5E4] rounded-4xl shadow-sm p-5 sm:p-7">
              <div className="hidden sm:grid grid-cols-12 gap-4 pb-3.5 border-b border-[#E7E5E4] text-[11px] font-bold uppercase tracking-wider text-[#71717A]">
                <div className="col-span-5">Product</div>
                <div className="col-span-2 text-center">Price</div>
                <div className="col-span-3 text-center">Quantity</div>
                <div className="col-span-2 text-right">Total</div>
              </div>

              <div className="divide-y divide-[#F2F0EC]">
                {itemsInCart.map((item) => {
                  const quantity = cartItems[item.id] || 0;
                  return (
                    <div
                      key={item.id}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center py-5"
                    >
                      {/* Product Info */}
                      <div className="sm:col-span-5 flex items-center gap-4">
                        <Link
                          to={`/product/${item.id}`}
                          className="w-20 h-24 rounded-2xl overflow-hidden bg-[#F2F0EC] border border-[#E7E5E4] shrink-0"
                        >
                          <img
                            src={item.image || FALLBACK_IMAGE}
                            alt={item.name}
                            onError={handleImgError}
                            className="w-full h-full object-cover"
                          />
                        </Link>
                        <div className="space-y-1 min-w-0">
                          {item.category && (
                            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#71717A]">
                              {item.category}
                            </p>
                          )}
                          <Link to={`/product/${item.id}`}>
                            <h3 className="text-sm font-semibold text-[#18181B] line-clamp-2 hover:text-[#C2410C] transition-colors">
                              {item.name}
                            </h3>
                          </Link>
                          {quantity > (item.stockQty ?? Infinity) && (
                            <p className="text-xs font-semibold text-red-700">
                              {item.stockQty === 0 ? "Out of stock. Please remove it." : `Only ${item.stockQty} available. Reduce the quantity.`}
                            </p>
                          )}
                          <button
                            type="button"
                            onClick={() => deleteFromCart(item.id)}
                            className="text-xs font-medium text-[#71717A] hover:text-[#C2410C] transition-colors cursor-pointer pt-0.5"
                          >
                            Remove
                          </button>
                        </div>
                      </div>

                      {/* Unit Price */}
                      <div className="sm:col-span-2 flex sm:block justify-between text-sm">
                        <span className="sm:hidden text-[#71717A]">Price</span>
                        <span className="font-semibold text-[#52525B] sm:text-center block">
                          ${item.new_price}
                        </span>
                      </div>

                      {/* Quantity Controls */}
                      <div className="sm:col-span-3 flex sm:justify-center justify-between items-center">
                        <span className="sm:hidden text-sm text-[#71717A]">
                          Quantity
                        </span>
                        <div className="inline-flex items-center gap-2 bg-[#FAF9F6] border border-[#E7E5E4] rounded-full p-1">
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.id)}
                            className="w-7 h-7 flex items-center justify-center rounded-full bg-white hover:bg-[#18181B] hover:text-white text-[#18181B] border border-[#E7E5E4] text-sm font-bold transition-colors cursor-pointer"
                          >
                            −
                          </button>
                          <span className="min-w-6 text-center text-sm font-semibold text-[#18181B]">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => addToCart(item.id)}
                            disabled={quantity >= (item.stockQty ?? Infinity)}
                            className="disabled:opacity-40 disabled:pointer-events-none w-7 h-7 flex items-center justify-center rounded-full bg-white hover:bg-[#18181B] hover:text-white text-[#18181B] border border-[#E7E5E4] text-sm font-bold transition-colors cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Line Total */}
                      <div className="sm:col-span-2 flex sm:block justify-between text-sm">
                        <span className="sm:hidden text-[#71717A]">Total</span>
                        <span className="font-bold text-[#18181B] sm:text-right block">
                          ${(item.new_price * quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Sticky Order Summary */}
            <div className="space-y-5 lg:sticky lg:top-28">
              {/* Order Summary Card */}
              <div className="bg-white border border-[#E7E5E4] rounded-4xl shadow-sm p-6 sm:p-7 space-y-5">
                <h2 className="text-lg font-extrabold tracking-tight text-[#18181B]">
                  Order Summary
                </h2>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-[#52525B]">
                    <span>Subtotal</span>
                    <span className="font-semibold text-[#18181B]">
                      ${subtotal.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#52525B]">
                    <span>Shipping</span>
                    <span className="font-semibold text-emerald-700">Free</span>
                  </div>
                </div>

                {/* Delivery Details */}
                <div className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#52525B]">
                    Delivery Details
                  </p>
                  {[
                    ["phone", "Phone number, e.g. 0300 1234567", "tel"],
                    ["address", "House, street and area", "text"],
                    ["city", "City", "text"],
                  ].map(([field, label, type]) => (
                    <input
                      key={field}
                      type={type}
                      value={delivery[field]}
                      onChange={(e) => setDelivery({ ...delivery, [field]: e.target.value })}
                      placeholder={label}
                      aria-label={label}
                      className="w-full h-11 px-4 bg-[#FAF9F6] border border-[#E7E5E4] rounded-xl text-sm text-[#18181B] outline-none focus:border-[#18181B]"
                    />
                  ))}
                </div>

                {/* Payment Method */}
                <div className="pt-2">
                  <label className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#52525B] mb-1.5">
                    Payment Method
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full h-11 px-4 bg-[#FAF9F6] border border-[#E7E5E4] rounded-xl text-sm font-medium text-[#18181B] outline-none focus:border-[#18181B] cursor-pointer transition-colors"
                  >
                    <option value="card">Credit / Debit Card</option>
                    <option value="cod">Cash on Delivery</option>
                    <option value="bank_transfer">Bank Transfer</option>
                  </select>
                </div>

                <div className="pt-4 border-t border-[#E7E5E4] flex justify-between items-baseline">
                  <span className="text-sm font-semibold text-[#18181B]">
                    Total
                  </span>
                  <span className="text-2xl font-extrabold text-[#18181B]">
                    ${subtotal.toFixed(2)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleCheckout}
                  disabled={loading}
                  className="w-full h-12 rounded-full bg-[#18181B] hover:bg-[#C2410C] disabled:bg-zinc-400 text-[#FAF9F6] text-sm font-semibold tracking-wide transition-colors duration-300 cursor-pointer shadow-sm"
                >
                  {loading ? "Processing Order..." : "Proceed to Checkout"}
                </button>
              </div>

              {/* Promo Code Card */}
              <form
                onSubmit={handlePromoSubmit}
                className="bg-white border border-[#E7E5E4] rounded-4xl shadow-sm p-6 space-y-3"
              >
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#52525B]">
                  Promo Code
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => {
                      setPromoCode(e.target.value);
                      setPromoNote("");
                    }}
                    placeholder="Enter code"
                    className="flex-1 h-10 px-4 bg-[#FAF9F6] border border-[#E7E5E4] rounded-full text-sm text-[#18181B] outline-none focus:border-[#18181B] transition-colors"
                  />
                  <button
                    type="submit"
                    className="px-5 h-10 rounded-full bg-[#18181B] hover:bg-[#C2410C] text-[#FAF9F6] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {promoNote && (
                  <p className="text-xs text-[#71717A]">{promoNote}</p>
                )}
              </form>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default CartItems;