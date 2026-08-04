import React, { useState, useEffect } from 'react';
import ProductCard from './productcard';
import BannerCarousel from './BannerCarousel';
import VerticalTicker from './VerticalTicker';
import { products } from './products';

const clothingProducts = [
  { id: 1, title: 'Shirt', price: 449, originalPrice: 2399, discount: 81, brand: 'MACGROW', size: 'S, M, L, XL', color: 'White', material: 'Cotton', rating: 4.2, description: 'Comfortable cotton shirt perfect for daily wear.' },
  { id: 2, title: 'Cargos', price: 619, originalPrice: 2499, discount: 75, brand: 'PRJ STYLE', size: '28, 30, 32, 34', color: 'Black', material: 'Denim', rating: 4.0, description: 'Stylish cargo pants with multiple pockets.' },
  { id: 3, title: 'Hoodie', price: 399, originalPrice: 999, discount: 60, brand: 'HIT SQUARE', size: 'S, M, L, XL', color: 'Blue', material: 'Fleece', rating: 4.5, description: 'Warm and cozy hoodie for winter season.' },
  { id: 10, title: 'Jacket', price: 799, originalPrice: 2999, discount: 73, brand: 'ROADSTER', size: 'S, M, L, XL', color: 'Black', material: 'Polyester', rating: 4.3, description: 'Stylish jacket perfect for winters and casual outings.' },
  { id: 11, title: 'Jeans', price: 549, originalPrice: 1999, discount: 72, brand: 'LEVIS', size: '28, 30, 32, 34', color: 'Blue', material: 'Denim', rating: 4.4, description: 'Classic blue denim jeans with slim fit design.' },
];

const electronicsProducts = [
  { id: 4, title: 'Headphone', price: 999, originalPrice: 3990, discount: 75, brand: 'boAt', size: 'One Size', color: 'Black', material: 'Plastic', rating: 4.3, description: 'Wireless headphone with 20hr battery life.' },
  { id: 5, title: 'Phone', price: 7499, originalPrice: 9999, discount: 25, brand: 'Redmi', size: '6.5 inch', color: 'Blue', material: 'Glass', rating: 4.1, description: 'Budget smartphone with 50MP camera.' },
  { id: 6, title: 'Speaker', price: 899, originalPrice: 2999, discount: 70, brand: 'Portronics', size: 'Small', color: 'Black', material: 'Plastic', rating: 4.4, description: 'Portable bluetooth speaker with deep bass.' },
  { id: 12, title: 'Smart Watch', price: 1499, originalPrice: 4999, discount: 70, brand: 'boAt', size: 'One Size', color: 'Black', material: 'Plastic', rating: 4.2, description: 'Smart watch with health tracking and notifications.' },
  { id: 13, title: 'Tablet', price: 12999, originalPrice: 19999, discount: 35, brand: 'Samsung', size: '10 inch', color: 'Grey', material: 'Glass', rating: 4.3, description: 'Android tablet perfect for work and entertainment.' },
];

const dealProducts = [
  { id: 7, title: 'Samsung TV', price: 22999, originalPrice: 54900, discount: 58, brand: 'Samsung', size: '43 inch', color: 'Black', material: 'LED', rating: 4.6, description: 'Full HD Smart LED TV with built-in apps.' },
  { id: 8, title: 'iPhone', price: 79999, originalPrice: 99999, discount: 20, brand: 'Apple', size: '6.1 inch', color: 'Black', material: 'Glass', rating: 4.8, description: 'Latest iPhone with A15 chip and great camera.' },
  { id: 9, title: 'Laptop', price: 45999, originalPrice: 65999, discount: 30, brand: 'HP', size: '15.6 inch', color: 'Silver', material: 'Aluminium', rating: 4.3, description: 'Fast laptop with i5 processor and 8GB RAM.' },
  { id: 14, title: 'Air Purifier', price: 8999, originalPrice: 17999, discount: 50, brand: 'Philips', size: 'Medium', color: 'White', material: 'Plastic', rating: 4.5, description: 'HEPA air purifier for clean and fresh indoor air.' },
  { id: 15, title: 'Microwave', price: 6999, originalPrice: 12999, discount: 46, brand: 'LG', size: '20 Litre', color: 'Black', material: 'Steel', rating: 4.4, description: 'Solo microwave oven perfect for reheating and cooking.' },
];

const allProducts = [...clothingProducts, ...electronicsProducts, ...dealProducts];

function Home() {
  const [suggested, setSuggested] = useState(
    [...allProducts].sort(() => Math.random() - 0.5).slice(0, 6)
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setSuggested([...allProducts].sort(() => Math.random() - 0.5).slice(0, 6));
    }, 33000);
    return () => clearInterval(timer);
  }, []);

  return (
    <main style={{ flex: 1, backgroundColor: '#dde5e7', padding: '30px 20px' }}>

      {/* Top section */}
      <div style={{ display: 'flex', gap: '15px', width: '100%', margin: '0 0 20px 0', alignItems: 'flex-start' }}>
        <div><VerticalTicker /></div>
        <div style={{ flex: 1 }}><BannerCarousel /></div>
        <div style={{ width: '100px' }}></div>
      </div>

      {/* Row 1 — Clothing */}
      <div style={{ backgroundColor: '#fff', borderRadius: '20px', padding: '15px', maxWidth: '1400px', margin: '0 auto 10px auto' }}>
        <h5 style={{ fontWeight: 'bold', marginBottom: '12px' }}>Men's Clothing</h5>
        <div style={{ display: 'flex', gap: '100px', justifyContent: 'center' }}>
          {clothingProducts.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </div>

      {/* Row 2 — Electronics */}
      <div style={{ backgroundColor: '#fff', borderRadius: '20px', padding: '15px', maxWidth: '1400px', margin: '0 auto 10px auto' }}>
        <h5 style={{ fontWeight: 'bold', marginBottom: '12px' }}>Electronics</h5>
        <div style={{ display: 'flex', gap: '100px', justifyContent: 'center' }}>
          {electronicsProducts.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </div>

      {/* Row 3 — Deals */}
      <div style={{ backgroundColor: '#fff', borderRadius: '20px', padding: '15px', maxWidth: '1400px', margin: '0 auto 15px auto' }}>
        <h5 style={{ fontWeight: 'bold', marginBottom: '12px' }}>Deal of the Day</h5>
        <div style={{ display: 'flex', gap: '100px', justifyContent: 'center' }}>
          {dealProducts.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </div>

      {/* Row 4 — Daily Offers */}
      <div style={{ backgroundColor: '#fff', borderRadius: '20px', padding: '15px', maxWidth: '1400px', margin: '0 auto 15px auto' }}>
        <h5 style={{ fontWeight: 'bold', marginBottom: '12px' }}>Daily Offers on Products</h5>
        <div style={{ display: 'flex', gap: '100px', justifyContent: 'center' }}>
          {dealProducts.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </div>

      {/* Row 5 — Other */}
      <div style={{ backgroundColor: '#fff', borderRadius: '20px', padding: '15px', maxWidth: '1400px', margin: '0 auto 15px auto' }}>
        <h5 style={{ fontWeight: 'bold', marginBottom: '12px' }}>Other</h5>
        <div style={{ display: 'flex', gap: '100px', justifyContent: 'center' }}>
          {dealProducts.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </div>

      {/* Suggestions */}
      <div style={{ backgroundColor: '#fff', borderRadius: '20px', padding: '15px', maxWidth: '1400px', margin: '0 auto 15px auto' }}>
        <h5 style={{ fontWeight: 'bold', marginBottom: '12px' }}>Suggestions For You</h5>
        <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap' }}>
          {suggested.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </div>
    {/* View All Button */}
<div style={{ textAlign: 'center', margin: '10px 0 20px 0' }}>
  <button
    style={{
      padding: '10px 30px',
      border: '1px solid #3c81c5',
      borderRadius: '20px',
      backgroundColor: '#fff',
      color: '#3c81c5',
      cursor: 'pointer',
      fontSize: '19px',
      fontWeight: '550',
    }}
  >
    View All ⇩
  </button>
</div>
    </main>
  );
}

export default Home;