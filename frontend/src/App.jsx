import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  useParams,
  Navigate,
} from "react-router-dom";
import Navbar from "./Components/Navbar/Navbar";
import Shop from "./Pages/Shop";
import ShopCategory from "./Pages/ShopCategory";
import Product from "./Pages/Product";
import Cart from "./Pages/Cart";
import MyOrders from "./Pages/MyOrders";
import LoginSignup from "./Pages/LoginSignup";
import Footer from "./Components/Footer/Footer";
import men_banner from "./Components/Assets/banner_mens.png";
import women_banner from "./Components/Assets/banner_women.png";
import kid_banner from "./Components/Assets/banner_kids.png";
import ProtectedRoute from "./Components/ProtectedRoute/ProtectedRoute";
import Admin from "./Pages/Admin/Admin";

const CATEGORY_BANNERS = {
  men: men_banner,
  mens: men_banner,
  women: women_banner,
  womens: women_banner,
  kid: kid_banner,
  kids: kid_banner,
};

function DynamicCategoryPage() {
  const { category } = useParams();
  const normalized = category.toLowerCase();
  const banner = CATEGORY_BANNERS[normalized] || men_banner;

  const dbCategory =
    normalized === "mens"
      ? "men"
      : normalized === "womens"
      ? "women"
      : normalized === "kids"
      ? "kid"
      : normalized;

  return (
    <ProtectedRoute>
      <ShopCategory banner={banner} category={dbCategory} />
    </ProtectedRoute>
  );
}

function AppLayout() {
  const location = useLocation();
  const isLoggedIn = Boolean(sessionStorage.getItem("auth-token"));
  const isAdminRoute = location.pathname.startsWith("/admin");

  return (
    <>
      {/* Show storefront Navbar only for logged-in customers (hide on /login and /admin/*) */}
      {isLoggedIn && !isAdminRoute && <Navbar />}

      <Routes>
        <Route path="/login" element={<LoginSignup />} />

        {/* Customer / Storefront Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Shop />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cart"
          element={
            <ProtectedRoute>
              <Cart />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-orders"
          element={
            <ProtectedRoute>
              <MyOrders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/product/:productid"
          element={
            <ProtectedRoute>
              <Product />
            </ProtectedRoute>
          }
        />

        {/* Dynamic route for all categories (men, women, kid, shoes, accessories, etc.) */}
        <Route path="/:category" element={<DynamicCategoryPage />} />

        {/* Merged Admin Panel Routes (Role-Protected) */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute requiredRole="admin">
              <Admin />
            </ProtectedRoute>
          }
        />

        {/* Catch-all: redirect anywhere else to login or home */}
        <Route
          path="*"
          element={<Navigate to={isLoggedIn ? "/" : "/login"} replace />}
        />
      </Routes>

      {/* Show storefront Footer only for logged-in customers */}
      {isLoggedIn && !isAdminRoute && <Footer />}
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;