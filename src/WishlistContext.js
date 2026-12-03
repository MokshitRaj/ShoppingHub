import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

/**
 * Wishlist — saved products with heart toggle, persisted to localStorage.
 */
const WishlistContext = createContext({
  wishlist: [],
  wishlistCount: 0,
  inWishlist: () => false,
  toggleWishlist: () => {},
  removeFromWishlist: () => {},
  clearWishlist: () => {},
});

const readStored = () => {
  try {
    return JSON.parse(localStorage.getItem('sh_wishlist')) || [];
  } catch {
    return [];
  }
};

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState(readStored);

  useEffect(() => {
    try {
      localStorage.setItem('sh_wishlist', JSON.stringify(wishlist));
    } catch {
      /* storage blocked */
    }
  }, [wishlist]);

  const toggleWishlist = (product) => {
    setWishlist((prev) => {
      if (prev.some((p) => p.id === product.id)) {
        return prev.filter((p) => p.id !== product.id);
      }
      return [...prev, { id: product.id, title: product.title, brand: product.brand, price: product.price, originalPrice: product.originalPrice, discount: product.discount, category: product.category, rating: product.rating, reviews: product.reviews, stock: product.stock, delivery: product.delivery, warranty: product.warranty }];
    });
  };

  const removeFromWishlist = (id) => {
    setWishlist((prev) => prev.filter((p) => p.id !== id));
  };

  const clearWishlist = () => setWishlist([]);

  const value = useMemo(
    () => ({
      wishlist,
      wishlistCount: wishlist.length,
      inWishlist: (id) => wishlist.some((p) => p.id === id),
      toggleWishlist,
      removeFromWishlist,
      clearWishlist,
    }),
    [wishlist]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  return useContext(WishlistContext);
}
