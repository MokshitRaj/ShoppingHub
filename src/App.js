import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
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
import { CartProvider } from './CartContext';

function App() {
  return (
    <CartProvider>
      <BrowserRouter>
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
          </Route>
        </Routes>
      </BrowserRouter>
    </CartProvider>
  );
}

export default App;