import React, { createContext, useState, useEffect } from "react";

export const ShopContext = createContext();

const ShopContextProvider = ({ children }) => {
  const [all_product, setAllProduct] = useState([]);
  const [cartItems, setCartItems] = useState({});

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch("http://localhost:4000/allproducts");
        const data = await response.json();
        setAllProduct(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Error fetching products:", error);
      }
    };
    fetchProducts();

    const token = sessionStorage.getItem("auth-token");
    if (token) {
      fetch("http://localhost:4000/getcart", {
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
      fetch("http://localhost:4000/addtocart", {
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
      fetch("http://localhost:4000/removefromcart", {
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
      fetch("http://localhost:4000/deletefromcart", {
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
    if (!sessionStorage.getItem("auth-token")) {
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
