import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './index.css';
import { AuthProvider } from './AuthContext';
import { CatalogProvider } from './CatalogContext';
import { ToastProvider } from './ToastContext';
import { WishlistProvider } from './WishlistContext';
import { CartProvider } from './CartContext';
import Layout from './Layout';
import Home from './Home';
import ProductDetails from './ProductDetails';
import CategoriesPage from './CategoriesPage';
import SignIn from './SignIn';
import SearchPage from './Searchpage';
import Cart from './Cart';
import Checkout from './Checkout';
import OrderConfirmation from './OrderConfirmation';
import OrderStatus from './OrderStatus';
import Return from './Return';
import BudgetBazaar from './BudgetBazaar';
import Wishlist from './Wishlist';

function App() {
  return (
    <AuthProvider>
      <CatalogProvider>
        <ToastProvider>
          <WishlistProvider>
            <CartProvider>
              <BrowserRouter basename={process.env.PUBLIC_URL || undefined}>
            <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="product/:id" element={<ProductDetails />} />
                <Route path="category/:name" element={<CategoriesPage />} />
                <Route path="categories" element={<CategoriesPage />} />
                <Route path="signin" element={<SignIn />} />
                <Route path="search/:query" element={<SearchPage />} />
                <Route path="cart" element={<Cart />} />
                <Route path="checkout/:id" element={<Checkout />} />
                <Route
                  path="order-confirmation/:orderId"
                  element={<OrderConfirmation />}
                />
                <Route path="order-status" element={<OrderStatus />} />
                <Route path="returns/:orderId" element={<Return />} />
                <Route path="budget" element={<BudgetBazaar />} />
                <Route path="budget/:amount" element={<BudgetBazaar />} />
                <Route path="wishlist" element={<Wishlist />} />
              </Route>
            </Routes>
          </BrowserRouter>
            </CartProvider>
          </WishlistProvider>
        </ToastProvider>
      </CatalogProvider>
    </AuthProvider>
  );
}

export default App;
