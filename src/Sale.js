import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { products } from './products';

function Sale() {
  const navigate = useNavigate();
  
  // Select sale products (every 3rd product gets 15-25% off)
  const saleProducts = products.map(product => ({
    ...product,
    originalPrice: product.price,
    discount: Math.floor(Math.random() * 10 + 15), // 15-25% discount
    dealPrice: Math.floor(product.price * (1 - (Math.floor(Math.random() * 10 + 15) / 100)))
  }));

  return (
    <main style={{ flex: 1, backgroundColor: '#f5f5f5', padding: '40px 20px', minHeight: '100vh' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '40px', textAlign: 'center' }}>
          <h1 style={{ fontSize: '36px', color: '#1976d2', marginBottom: '10px' }}>🏷️ Sale</h1>
          <p style={{ fontSize: '16px', color: '#666' }}>Shop our store-wide sale with discounts on all products</p>
        </div>

        {/* Sale Banner */}
        <div style={{
          backgroundColor: '#1976d2',
          color: '#fff',
          padding: '30px',
          borderRadius: '10px',
          marginBottom: '30px',
          textAlign: 'center'
        }}>
          <p style={{ fontSize: '24px', fontWeight: 'bold', margin: '0 0 10px 0' }}>
            💰 MEGA SALE - Up to 25% OFF! 💰
          </p>
          <p style={{ fontSize: '16px', margin: 0 }}>
            All products included | Valid this month only
          </p>
        </div>

        {/* Filter Options */}
        <div style={{
          backgroundColor: '#fff',
          padding: '20px',
          borderRadius: '10px',
          marginBottom: '30px',
          display: 'flex',
          gap: '10px',
          flexWrap: 'wrap'
        }}>
          <button className="btn btn-sm btn-primary">All Products</button>
          <button className="btn btn-sm btn-outline-primary">Under ₹500</button>
          <button className="btn btn-sm btn-outline-primary">₹500 - ₹1000</button>
          <button className="btn btn-sm btn-outline-primary">₹1000 - ₹2000</button>
          <button className="btn btn-sm btn-outline-primary">Above ₹2000</button>
        </div>

        {/* Products Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
          gap: '20px',
          marginBottom: '40px'
        }}>
          {saleProducts.map((product) => (
            <div
              key={product.id}
              onClick={() => navigate(`/product/${product.id}`)}
              style={{
                backgroundColor: '#fff',
                borderRadius: '10px',
                overflow: 'hidden',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                cursor: 'pointer',
                transition: 'transform 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              {/* Product Image */}
              <div style={{
                backgroundColor: '#f0f0f0',
                height: '200px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '40px',
                position: 'relative'
              }}>
                📦
                <div style={{
                  position: 'absolute',
                  top: '10px',
                  right: '10px',
                  backgroundColor: '#1976d2',
                  color: '#fff',
                  padding: '8px 12px',
                  borderRadius: '5px',
                  fontWeight: 'bold',
                  fontSize: '14px'
                }}>
                  -{product.discount}%
                </div>
              </div>

              {/* Product Info */}
              <div style={{ padding: '15px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 'bold', margin: '0 0 10px 0', color: '#333' }}>
                  {product.title}
                </h3>

                {/* Price */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                  <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#1976d2' }}>
                    ₹{product.dealPrice}
                  </span>
                  <span style={{ fontSize: '14px', color: '#999', textDecoration: 'line-through' }}>
                    ₹{product.originalPrice}
                  </span>
                </div>

                {/* Save Amount */}
                <div style={{
                  backgroundColor: '#e3f2fd',
                  padding: '8px',
                  borderRadius: '5px',
                  marginBottom: '10px',
                  fontSize: '12px',
                  color: '#1565c0',
                  textAlign: 'center'
                }}>
                  Save ₹{product.originalPrice - product.dealPrice}
                </div>

                {/* Button */}
                <button
                  className="btn btn-primary"
                  style={{
                    width: '100%',
                    padding: '10px',
                    fontWeight: 'bold',
                    fontSize: '14px'
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/product/${product.id}`);
                  }}
                >
                  🛒 Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Back Button */}
        <div style={{ textAlign: 'center', marginTop: '30px' }}>
          <button
            className="btn btn-outline-primary"
            onClick={() => navigate(-1)}
            style={{ padding: '12px 30px' }}
          >
            ← Back
          </button>
        </div>
      </div>
    </main>
  );
}

export default Sale;