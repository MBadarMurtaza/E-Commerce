import React, { createContext, useState, useEffect } from "react";

export const ShopContext = createContext();

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

const ShopContextProvider = ({ children }) => {
  const [all_product, setAllProduct] = useState([]);
  const [cartItems, setCartItems] = useState({});

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(`${API_URL}/allproducts`);
        const data = await response.json();
        setAllProduct(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Error fetching products:", error);
      }
    };
    fetchProducts();

    const token = sessionStorage.getItem("auth-token");
    const role = sessionStorage.getItem("user-role");
    if (token && role !== "admin") {
      fetch(`${API_URL}/getcart`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "auth-token": token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      })
        .then(async (res) => {
          const data = await res.json();
          if (res.ok && data.success) {
            setCartItems(data.cartData || {});
          } else {
            console.warn("Could not load saved cart:", data.message || res.status);
          }
        })
        .catch((error) => {
          console.error("Error fetching cart:", error);
        });
    }
  }, []);

  const addToCart = (itemId) => {
    setCartItems((prev) => ({
      ...prev,
      [itemId]: (prev[itemId] || 0) + 1,
    }));

    const token = sessionStorage.getItem("auth-token");
    if (token) {
      fetch(`${API_URL}/addtocart`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "auth-token": token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ productId: itemId }),
      })
        .then(async (response) => {
          const data = await response.json();
          if (!response.ok || !data.success) {
            console.warn("Add to cart sync failed:", data.message || response.status);
          }
        })
        .catch((error) => {
          console.error("Error adding to cart:", error);
        });
    }
  };

  const removeFromCart = (itemId) => {
    setCartItems((prev) => {
      if (!prev[itemId]) return prev;
      const updatedCart = { ...prev };
      if (updatedCart[itemId] > 1) {
        updatedCart[itemId] -= 1;
      } else {
        delete updatedCart[itemId];
      }
      return updatedCart;
    });

    const token = sessionStorage.getItem("auth-token");
    if (token) {
      fetch(`${API_URL}/removefromcart`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "auth-token": token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ itemId }),
      })
        .then(async (res) => {
          const data = await res.json();
          if (res.ok && data.success) {
            setCartItems(data.cartData);
          } else {
            console.warn("Remove from cart sync failed:", data.message || res.status);
          }
        })
        .catch((error) => {
          console.error("Error removing from cart:", error);
        });
    }
  };

  const deleteFromCart = (itemId) => {
    setCartItems((prev) => {
      const updatedCart = { ...prev };
      delete updatedCart[itemId];
      return updatedCart;
    });

    const token = sessionStorage.getItem("auth-token");
    if (token) {
      fetch(`${API_URL}/deletefromcart`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "auth-token": token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ itemId }),
      })
        .then(async (res) => {
          const data = await res.json();
          if (res.ok && data.success) {
            setCartItems(data.cartData);
          } else {
            console.warn("Delete from cart sync failed:", data.message || res.status);
          }
        })
        .catch((error) => {
          console.error("Error deleting from cart:", error);
        });
    }
  };

  const getTotalCartItems = () => {
    if (
      !sessionStorage.getItem("auth-token") ||
      sessionStorage.getItem("user-role") === "admin"
    ) {
      return 0;
    }
    let totalItem = 0;
    for (const item in cartItems) {
      if (cartItems[item] > 0) {
        totalItem += cartItems[item];
      }
    }
    return totalItem;
  };

  const contextValue = {
    all_product,
    cartItems,
    addToCart,
    removeFromCart,
    deleteFromCart,
    getTotalCartItems,
  };

  return (
    <ShopContext.Provider value={contextValue}>{children}</ShopContext.Provider>
  );
};

export default ShopContextProvider;
