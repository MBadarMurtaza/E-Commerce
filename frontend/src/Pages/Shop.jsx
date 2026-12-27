import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ShopContext } from "../Context/ShopContext";
import ProductSearch from "../Components/ProductSearch/ProductSearch";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&q=80";

const CATEGORY_IMAGES = {
  women: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&q=80",
  men: "https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?w=800&q=80",
  kid: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=800&q=80",
  shoes: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80",
  accessories: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80",
};

const DEFAULT_CATEGORIES = [
  { name: "women", slug: "women" },
  { name: "men", slug: "men" },
  { name: "kid", slug: "kid" },
  { name: "shoes", slug: "shoes" },
  { name: "accessories", slug: "accessories" },
];

const REVIEWS = [
  {
    name: "Ayesha K.",
    city: "Lahore",
    text: "The quality of the knitwear and fast delivery completely exceeded my expectations. Will definitely order again.",
  },
  {
    name: "Bilal M.",
    city: "Karachi",
    text: "Finally found a store where the jackets and sneakers look exactly like the photos. Seamless checkout with COD.",
  },
  {
    name: "Hina S.",
    city: "Islamabad",
    text: "Bought outfits for the whole family across Men, Women, and Kid categories. Everything fit perfectly.",
  },
];

function Shop() {
  const shopCtx = useContext(ShopContext) || {};
  const contextProducts = useMemo(
    () =>
      Array.isArray(shopCtx.all_product)
        ? shopCtx.all_product
        : Array.isArray(shopCtx.all_products)
          ? shopCtx.all_products
          : [],
    [shopCtx.all_product, shopCtx.all_products]
  );
  const addToCart = shopCtx.addToCart;

  const [products, setProducts] = useState(contextProducts);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [activeTab, setActiveTab] = useState("all");
  const [addedId, setAddedId] = useState(null);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const addedTimer = useRef(null);

  useEffect(() => {
    if (Array.isArray(contextProducts) && contextProducts.length > 0) {
      setProducts(contextProducts);
    }
  }, [contextProducts]);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${API_URL}/api/categories`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Categories request failed: ${res.status}`);
        return res.json();
      })
      .then((data) => {
        const categoryData = Array.isArray(data)
          ? data
          : data?.success && Array.isArray(data.categories)
            ? data.categories
            : [];
        const normalized = categoryData
          .map((cat) => {
            if (typeof cat === "string") {
              const slug = cat.trim().toLowerCase();
              return slug ? { name: cat.trim(), slug } : null;
            }

            const name = typeof cat?.name === "string" ? cat.name.trim() : "";
            const slug = typeof cat?.slug === "string" ? cat.slug.trim().toLowerCase() : "";
            const normalizedSlug = (slug || name).toLowerCase();
            if (!name && !normalizedSlug) return null;
            return {
              ...cat,
              name: name || normalizedSlug,
              slug: normalizedSlug,
            };
          })
          .filter(Boolean);

        const uniqueCategories = normalized.filter(
          (cat, index, all) =>
            all.findIndex((item) => item.slug === cat.slug) === index
        );
        if (uniqueCategories.length > 0) setCategories(uniqueCategories);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          console.error("Failed to load categories:", err);
        }
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (contextProducts.length > 0) return;
    const controller = new AbortController();

    fetch(`${API_URL}/allproducts`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Products request failed: ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setProducts(data);
        } else if (Array.isArray(data?.products) && data.products.length > 0) {
          setProducts(data.products);
        }
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          console.error("Fallback products fetch failed:", err);
        }
      });

    return () => controller.abort();
  }, [contextProducts.length]);

  useEffect(
    () => () => {
      if (addedTimer.current) clearTimeout(addedTimer.current);
    },
    []
  );

  const filteredProducts = products.filter((item) => {
    if (!item || typeof item !== "object") return false;
    if (activeTab === "all") return true;
    return typeof item.category === "string"
      ? item.category.trim().toLowerCase() === activeTab
      : false;
  });

  const categoryTabs = useMemo(() => {
    const tabs = categories
      .map((cat) => {
        if (typeof cat?.slug === "string" && cat.slug.trim()) {
          return cat.slug.trim().toLowerCase();
        }
        if (typeof cat?.name === "string" && cat.name.trim()) {
          return cat.name.trim().toLowerCase();
        }
        return null;
      })
      .filter(Boolean);
    return ["all", ...tabs.filter((tab, index) => tabs.indexOf(tab) === index)];
  }, [categories]);

  const uniqueTrending = [];
  const seenImages = new Set();
  for (const prod of filteredProducts) {
    const imgKey = prod.image || prod.name || prod.id || prod._id;
    if (!seenImages.has(imgKey)) {
      seenImages.add(imgKey);
      uniqueTrending.push(prod);
    }
    if (uniqueTrending.length === 8) break;
  }

  const handleQuickAdd = (id) => {
    if (id != null && typeof addToCart === "function") {
      addToCart(id);
      setAddedId(id);
      if (addedTimer.current) clearTimeout(addedTimer.current);
      addedTimer.current = setTimeout(() => setAddedId(null), 1200);
    }
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  const handleImgError = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = FALLBACK_IMAGE;
  };

  return (
    <div className="bg-[#FAF9F6] text-[#18181B] overflow-x-hidden">
      {/* 1. Minimal Announcement Bar */}
      <div className="bg-[#18181B] text-[#FAF9F6] text-center py-2.5 px-4 text-xs tracking-widest uppercase">
        Complimentary shipping over $75 &nbsp;·&nbsp; Code{" "}
        <span className="text-[#FDBA74] font-semibold">WELCOME10</span> for 10% off
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 pt-8">
        <ProductSearch />
      </div>

      {/* 2. Editorial Split Hero */}
            <section className="max-w-7xl mx-auto px-6 md:px-12 pt-10 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#F2F0EC] border border-[#E7E5E4] rounded-[2rem] p-8 md:p-14">
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-flex items-center gap-2 bg-white/80 border border-[#E7E5E4] text-[#C2410C] text-[11px] font-bold uppercase tracking-[0.18em] px-4 py-1.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C2410C]" />
              Winter / Spring Edit
            </span>

            <h1 className="text-4xl md:text-6xl font-extrabold leading-[1.08] tracking-tight text-[#18181B]">
              Quiet luxury, <br />
              made for{" "}
              <span className="italic font-semibold text-[#C2410C]">
                everyday.
              </span>
            </h1>

            <p className="text-[#52525B] text-base md:text-lg max-w-md leading-relaxed">
              Thoughtfully curated apparel, footwear, and accessories across all
              five collections—designed to mix effortlessly.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/women"
                className="px-7 py-3.5 rounded-full bg-[#18181B] text-[#FAF9F6] font-semibold text-sm hover:bg-[#C2410C] transition-colors duration-300 shadow-sm"
              >
                Shop Collection
              </Link>
              <Link
                to="/shoes"
                className="px-7 py-3.5 rounded-full bg-white border border-[#D6D3D1] text-[#18181B] font-semibold text-sm hover:border-[#18181B] transition-colors duration-300"
              >
                Explore Footwear →
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-5 text-xs uppercase tracking-wider text-[#71717A] font-medium border-t border-[#E7E5E4]">
              <span>{products.length > 0 ? `${products.length}+` : "250+"} Styles</span>
              <span>·</span>
              <span>4.9★ Rated</span>
              <span>·</span>
              <span>30-Day Returns</span>
            </div>
          </div>

          <div className="lg:col-span-6 relative h-[360px] md:h-[480px] rounded-[1.5rem] overflow-hidden shadow-md group bg-[#E7E5E4]">
            <img
              src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1000&q=80"
              alt="New Season Fashion"
              onError={handleImgError}
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute bottom-5 left-5 right-5 sm:right-auto bg-[#FAF9F6]/90 backdrop-blur-md border border-white/60 px-5 py-3.5 rounded-2xl shadow-lg">
              <p className="text-[11px] uppercase tracking-widest text-[#71717A] font-semibold">
                Featured Drop
              </p>
              <p className="text-sm font-bold text-[#18181B] mt-0.5">
                Up to 30% Off Seasonal Essentials
              </p>
            </div>
          </div>
        </div>
      </section>


      {/* 3. Dynamic Shop by Category */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-12">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C2410C] mb-1">
              Departments
            </p>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
              Shop by Category
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map((cat) => {
            const rawName = typeof cat.name === "string" ? cat.name : "";
            const slug =
              typeof cat.slug === "string" && cat.slug.trim()
                ? cat.slug.trim().toLowerCase()
                : rawName.trim().toLowerCase();
            if (!slug) return null;
            const label = rawName
              ? rawName.charAt(0).toUpperCase() + rawName.slice(1)
              : slug.charAt(0).toUpperCase() + slug.slice(1);
            const img = CATEGORY_IMAGES[slug] || FALLBACK_IMAGE;

            return (
              <Link
                key={cat._id || slug}
                to={`/${slug}`}
                className="group relative h-64 rounded-2xl overflow-hidden border border-[#E7E5E4] hover:shadow-xl transition-all duration-300"
              >
                <img
                  src={img}
                  alt={label}
                  onError={handleImgError}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-linear-to-t from-[#18181B]/80 via-[#18181B]/15 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white z-10">
                  <h3 className="text-lg font-bold tracking-tight">{label}</h3>
                  <p className="text-xs text-white/80 group-hover:translate-x-1 transition-transform inline-block mt-0.5">
                    Explore →
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. Tabbed Trending Products */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C2410C] mb-1">
              Curated Picks
            </p>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
              Trending Now
            </h2>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {categoryTabs.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer ${
                  activeTab === tab
                    ? "bg-[#18181B] text-[#FAF9F6] shadow-sm"
                    : "bg-white border border-[#E7E5E4] text-[#52525B] hover:border-[#18181B] hover:text-[#18181B]"
                }`}
              >
                {tab === "all"
                  ? "All"
                  : tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {uniqueTrending.length === 0 ? (
          <div className="text-center py-16 bg-[#F2F0EC] border border-[#E7E5E4] rounded-3xl text-[#52525B]">
            <p className="font-medium">No products found for this category yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {uniqueTrending.map((item, index) => {
              const productId = item.id;
              const stockQty = Number(item.stockQty);
              const outOfStock =
                item.available === false ||
                (item.stockQty != null && Number.isFinite(stockQty) && stockQty <= 0);
              const oldPrice = Number(item.old_price);
              const newPrice = Number(item.new_price);
              const discount =
                Number.isFinite(oldPrice) &&
                Number.isFinite(newPrice) &&
                oldPrice > newPrice &&
                oldPrice > 0
                  ? Math.round(
                      ((oldPrice - newPrice) / oldPrice) * 100
                    )
                  : 0;
              const isAdded = addedId === productId;

              return (
                <div
                  key={productId ?? item._id ?? `${item.name}-${index}`}
                  className="group bg-white border border-[#E7E5E4] rounded-2xl overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="relative h-72 bg-[#F2F0EC] overflow-hidden">
                    <Link
                      to={productId != null ? `/product/${productId}` : "#"}
                      aria-disabled={productId == null}
                    >
                      <img
                        src={item.image || FALLBACK_IMAGE}
                        alt={item.name || "Product"}
                        onError={handleImgError}
                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    </Link>
                    {discount > 0 && (
                      <span className="absolute top-3 left-3 bg-[#18181B]/85 backdrop-blur-sm text-[#FAF9F6] text-[11px] font-semibold px-2.5 py-1 rounded-full z-10">
                        -{discount}%
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleQuickAdd(productId)}
                      disabled={outOfStock || productId == null}
                      aria-label={
                        outOfStock
                          ? `${item.name || "Product"} is out of stock`
                          : `Quick add ${item.name || "product"} to cart`
                      }
                      className={`absolute bottom-3 left-3 right-3 text-white text-xs uppercase tracking-wider font-semibold py-2.5 rounded-xl transition-all duration-300 cursor-pointer z-10 md:opacity-0 md:group-hover:opacity-100 md:translate-y-2 md:group-hover:translate-y-0 ${
                        outOfStock || productId == null
                          ? "bg-zinc-500 cursor-not-allowed"
                          : isAdded
                          ? "bg-emerald-700"
                          : "bg-[#18181B]/90 hover:bg-[#C2410C]"
                      }`}
                    >
                      {outOfStock
                        ? "Out of Stock"
                        : isAdded
                          ? "✓ Added to Cart"
                          : "+ Quick Add"}
                    </button>
                  </div>

                  <div className="p-4 space-y-1.5">
                    <p className="text-[10px] uppercase tracking-[0.16em] text-[#71717A] font-semibold">
                      {typeof item.category === "string" ? item.category : "Collection"}
                    </p>
                    <Link
                      to={productId != null ? `/product/${productId}` : "#"}
                      aria-disabled={productId == null}
                    >
                      <h3 className="text-sm font-semibold text-[#18181B] line-clamp-1 hover:text-[#C2410C] transition-colors">
                        {item.name || "Unnamed product"}
                      </h3>
                    </Link>
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-2">
                        <span className="text-base font-bold text-[#18181B]">
                          ${Number.isFinite(newPrice) ? newPrice : "0"}
                        </span>
                        {Number.isFinite(oldPrice) && oldPrice > newPrice && (
                          <span className="text-xs text-[#A1A1AA] line-through">
                            ${oldPrice}
                          </span>
                        )}
                      </div>
                      {!outOfStock && item.stockQty != null && stockQty > 0 && stockQty < 20 && (
                        <span className="text-[11px] text-[#C2410C] font-medium">
                          {stockQty} left
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 5. Promotional Bento Grid (Locked Heights) */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link
            to="/shoes"
            className="group relative rounded-3xl overflow-hidden h-80 md:h-120der border-[#E7E5E4] shadow-sm block"
          >
            <img
              src="https://images.unsplash.com/photo-1549298916-b41d501d3772?w=1000&q=80"
              alt="Footwear Collection"
              onError={handleImgError}
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-linear-to-t from-[#18181B]/80 via-[#18181B]/20 to-transparent" />
            <div className="absolute bottom-8 left-8 text-white space-y-2 z-10">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FDBA74]">
                Just Dropped
              </span>
              <h3 className="text-3xl font-extrabold tracking-tight">
                New Season Footwear
              </h3>
              <p className="text-sm text-white/85 underline underline-offset-4">
                Shop Shoes →
              </p>
            </div>
          </Link>

          <div className="flex flex-col gap-6">
            <Link
              to="/accessories"
              className="group relative rounded-3xl overflow-hidden h-57 border border-[#E7E5E4] shadow-sm block"
            >
              <img
                src="https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=900&q=80"
                alt="Accessories"
                onError={handleImgError}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-linear-to-r from-[#18181B]/80 via-[#18181B]/30 to-transparent" />
              <div className="absolute inset-y-0 left-8 flex flex-col justify-center text-white space-y-1 z-10">
                <h3 className="text-2xl font-bold tracking-tight">
                  Minimalist Accessories
                </h3>
                <p className="text-sm text-white/80">Watches, bags & shades →</p>
              </div>
            </Link>

            <Link
              to="/kid"
              className="group relative rounded-3xl overflow-hidden h-57 border border-[#E7E5E4] shadow-sm block"
            >
              <img
                src="https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=900&q=80"
                alt="Kids Essentials"
                onError={handleImgError}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-linear-to-r from-[#18181B]/80 via-[#18181B]/30 to-transparent" />
              <div className="absolute inset-y-0 left-8 flex flex-col justify-center text-white space-y-1 z-10">
                <h3 className="text-2xl font-bold tracking-tight">
                  Kids' Everyday Essentials
                </h3>
                <p className="text-sm text-white/80">Comfort meets play →</p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Trust & Value Strip */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 bg-white border border-[#E7E5E4] rounded-3xl p-8">
          {[
            { title: "Free Shipping", desc: "On orders over $75" },
            { title: "Secure Checkout", desc: "Card, COD & Bank Transfer" },
            { title: "Easy Returns", desc: "30-day hassle-free policy" },
            { title: "24/7 Support", desc: "Always here to help" },
          ].map((feat) => (
            <div key={feat.title} className="space-y-1">
              <div className="w-6 h-0.5 bg-[#C2410C] mb-2" />
              <h4 className="font-bold text-sm text-[#18181B]">{feat.title}</h4>
              <p className="text-xs text-[#71717A]">{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Customer Reviews */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-12">
        <div className="text-center mb-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C2410C] mb-1">
            Testimonials
          </p>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
            Loved by Shoppers
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {REVIEWS.map((rev) => (
            <div
              key={rev.name}
              className="bg-white border border-[#E7E5E4] rounded-2xl p-6 space-y-3"
            >
              <div className="text-[#C2410C] text-xs tracking-widest">★★★★★</div>
              <p className="text-[#52525B] text-sm leading-relaxed">
                "{rev.text}"
              </p>
              <div className="pt-2 border-t border-[#F2F0EC]">
                <p className="font-bold text-sm text-[#18181B]">{rev.name}</p>
                <p className="text-xs text-[#A1A1AA]">{rev.city}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. Editorial Dark Newsletter Card */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 pb-20 pt-6">
        <div className="bg-[#18181B] text-[#FAF9F6] rounded-4xl px-8 py-14 md:py-16 text-center space-y-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FDBA74]">
            The Edit
          </p>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Early Access & Exclusive Drops
          </h2>
          <p className="text-zinc-400 text-sm md:text-base max-w-lg mx-auto">
            Join our mailing list for seasonal previews and 10% off your first
            order.
          </p>

          {subscribed ? (
            <p className="text-emerald-400 font-semibold pt-2 text-sm">
              You're in — use code WELCOME10 at checkout.
            </p>
          ) : (
            <form
              onSubmit={handleSubscribe}
              className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto pt-2"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="w-full px-5 py-3.5 rounded-full text-sm text-[#18181B] bg-[#FAF9F6] focus:outline-none focus:ring-2 focus:ring-[#C2410C]"
              />
              <button
                type="submit"
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#C2410C] hover:bg-[#9A3412] text-white text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer"
              >
                Subscribe
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

export default Shop;