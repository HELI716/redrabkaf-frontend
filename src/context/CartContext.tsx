"use client";

import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from "react";
import { api } from "@/lib/api";
import { Cart } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";

interface CartContextValue {
  cart: Cart | null;
  itemCount: number;
  refreshCart: () => Promise<void>;
  addItem: (productId: number, qty?: number) => Promise<void>;
  removeItem: (productId: number) => Promise<void>;
  clearLocalCart: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);

  const refreshCart = useCallback(async () => {
    if (!user) {
      setCart(null);
      return;
    }
    try {
      const data = await api.get<Cart>("/api/cart");
      setCart(data);
    } catch {
      setCart(null);
    }
  }, [user]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addItem = useCallback(
    async (productId: number, qty = 1) => {
      const data = await api.post<Cart>("/api/cart/items", { product_id: productId, qty });
      setCart(data);
    },
    [],
  );

  const removeItem = useCallback(async (productId: number) => {
    const data = await api.delete<Cart>(`/api/cart/items/${productId}`);
    setCart(data);
  }, []);

  const clearLocalCart = useCallback(() => {
    setCart({ items: {}, ttlRemaining: null });
  }, []);

  const itemCount = cart ? Object.values(cart.items).reduce((a, b) => a + b, 0) : 0;

  return (
    <CartContext.Provider value={{ cart, itemCount, refreshCart, addItem, removeItem, clearLocalCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
