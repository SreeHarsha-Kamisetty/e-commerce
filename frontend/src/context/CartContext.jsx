import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { CartAPI } from "../api/endpoints";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { token } = useAuth();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!token) {
      setCart(null);
      return;
    }
    setLoading(true);
    try {
      const c = await CartAPI.get();
      setCart(c);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const add = async (product_id, quantity = 1, currency = "USD") => {
    await CartAPI.add({ product_id, quantity, currency });
    await refresh();
  };

  const remove = async product_id => {
    await CartAPI.remove(product_id);
    await refresh();
  };

  const clear = async () => {
    await CartAPI.clear();
    await refresh();
  };

  const itemCount = cart?.totals?.item_count || 0;

  return (
    <CartContext.Provider value={{ cart, loading, refresh, add, remove, clear, itemCount }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
