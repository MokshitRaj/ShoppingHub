import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { cartService } from './api';

const CartContext = createContext({
  cartItems: [],
  addToCart: () => {},
  removeFromCart: () => {},
  updateQty: () => {},
  clearCart: () => {},
  totalPrice: 0,
});

const readLocalCart = () => {
  try {
    return JSON.parse(localStorage.getItem('sh_cart')) || [];
  } catch {
    return [];
  }
};

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(readLocalCart);
  const hydrated = useRef(false);

  /* Hydrate from the backend once — the server cart wins only when
     the local one is empty (e.g. first visit on a new device). */
  useEffect(() => {
    let alive = true;
    cartService
      .get()
      .then((items) => {
        if (alive && Array.isArray(items) && items.length > 0) {
          setCartItems((current) => (current.length === 0 ? items : current));
        }
      })
      .catch(() => {})
      .finally(() => {
        hydrated.current = true;
      });
    return () => {
      alive = false;
    };
  }, []);

  /* Persist every change: localStorage (instant) + best-effort server sync. */
  useEffect(() => {
    try {
      localStorage.setItem('sh_cart', JSON.stringify(cartItems));
    } catch {
      /* storage blocked */
    }
    if (!hydrated.current) return;
    cartService.save(cartItems).catch(() => {});
  }, [cartItems]);

  const addToCart = (product) => {
    setCartItems((prev) => {
      const exists = prev.find((item) => item.id === product.id);
      if (exists) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const removeFromCart = (id) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const updateQty = (id, qty) => {
    if (qty < 1) return;
    setCartItems((prev) => prev.map((item) => (item.id === id ? { ...item, qty } : item)));
  };

  const clearCart = () => setCartItems([]);

  const totalPrice = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cartItems]
  );

  const value = useMemo(
    () => ({ cartItems, addToCart, removeFromCart, updateQty, clearCart, totalPrice }),
    [cartItems, totalPrice]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}
