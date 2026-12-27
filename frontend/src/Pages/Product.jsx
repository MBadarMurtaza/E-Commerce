import React, { useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ShopContext } from "../Context/ShopContext";
import BreadCrumps from "../Components/BreadCrumps/BreadCrumps";
import ProductDisplay from "../Components/ProdcutDisplay/ProductDisplay";
import DescriptionBox from "../Components/DescriptionBox/DescriptionBox";
import RelatedProducts from "../Components/RelatedProducts/RelatedProducts";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

function Product() {
  const shopCtx = useContext(ShopContext) || {};
  const allProducts = shopCtx.all_product || shopCtx.all_products || [];
  const { productid } = useParams();

  const [fallbackProducts, setFallbackProducts] = useState([]);
  const [loading, setLoading] = useState(allProducts.length === 0);

  // Fallback fetch if user refreshes directly on /product/:productid
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (allProducts.length > 0) {
      setLoading(false);
      return;
    }

    fetch(`${API_URL}/allproducts`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setFallbackProducts(data);
        else if (Array.isArray(data?.products)) setFallbackProducts(data.products);
      })
      .catch((err) => console.error("Failed to fetch product:", err))
      .finally(() => setLoading(false));
  }, [allProducts.length, productid]);

  const sourceList = allProducts.length > 0 ? allProducts : fallbackProducts;
  const product = sourceList.find((e) => e.id === Number(productid));

  if (loading) {
    return (
      <div className="min-h-[70vh] bg-[#FAF9F6] flex items-center justify-center px-6">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-[#E7E5E4] border-t-[#C2410C] rounded-full animate-spin mx-auto" />
          <p className="text-sm text-[#71717A] font-medium">Loading product...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[70vh] bg-[#FAF9F6] flex items-center justify-center px-6">
        <div className="max-w-md w-full bg-white border border-[#E7E5E4] rounded-3xl p-10 text-center space-y-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C2410C]">
            Not Found
          </p>
          <h1 className="text-2xl font-extrabold text-[#18181B]">
            Product not found
          </h1>
          <p className="text-sm text-[#52525B]">
            This item may have been removed or the link might be incorrect.
          </p>
          <Link
            to="/"
            className="inline-block mt-2 px-7 py-3 rounded-full bg-[#18181B] hover:bg-[#C2410C] text-[#FAF9F6] text-sm font-semibold transition-colors"
          >
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#18181B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-8 sm:py-12 space-y-10">
        {/* Breadcrumb Pill */}
        <div className="bg-white border border-[#E7E5E4] rounded-2xl px-5 py-3.5 shadow-sm">
          <BreadCrumps name={product.name} category={product.category} />
        </div>

        {/* Main Product Card */}
        <div className="bg-white border border-[#E7E5E4] rounded-4xl p-5 sm:p-8 lg:p-10 shadow-sm">
          <ProductDisplay
            image={product.image}
            name={product.name}
            old_price={product.old_price}
            new_price={product.new_price}
            id={product.id}
            category={product.category}
            stockQty={product.stockQty}
          />
        </div>

        {/* Description Box */}
        <div className="bg-white border border-[#E7E5E4] rounded-4xl p-5 sm:p-8 shadow-sm">
          <DescriptionBox />
        </div>

        {/* Related Products */}
        <div className="pt-4">
          <div className="mb-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C2410C] mb-1">
              You May Also Like
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#18181B]">
              Related Products
            </h2>
          </div>
          <div className="bg-white border border-[#E7E5E4] rounded-4xl p-5 sm:p-8 shadow-sm">
            <RelatedProducts category={product.category} currentId={product.id} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Product;
