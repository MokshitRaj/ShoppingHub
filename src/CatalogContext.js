import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { fetchProducts } from './api';
import { products as bundledProducts } from './products';

/**
 * Loads the product catalog once from the backend.
 * Falls back to the bundled catalog if the API is unreachable,
 * so the site always renders something.
 */
const CatalogContext = createContext({ products: [], ready: false, source: 'local' });

export function CatalogProvider({ children }) {
  const [apiProducts, setApiProducts] = useState(null);

  useEffect(() => {
    let alive = true;
    fetchProducts()
      .then((rows) => {
        if (alive && Array.isArray(rows) && rows.length > 0) setApiProducts(rows);
      })
      .catch(() => {
        /* keep bundled fallback */
      });
    return () => {
      alive = false;
    };
  }, []);

  const value = useMemo(
    () => ({
      products: apiProducts || bundledProducts,
      ready: apiProducts !== null,
      source: apiProducts ? 'api' : 'local',
    }),
    [apiProducts]
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export const useCatalog = () => useContext(CatalogContext);
