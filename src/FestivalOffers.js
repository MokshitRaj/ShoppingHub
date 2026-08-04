import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { products } from './products';

function FestivalOffers() {
  const navigate = useNavigate();
  
  // Select festival products (every 5th product gets 25-35% off)
  const festivalProducts = products.filter((_, index) => index % 5 === 0).map(product => ({
    ...product,
    originalPrice: product.price,
    discount: Math.floor(Math.random() * 10 + 25), // 25-35% discount
    dealPrice: Math.floor(product.price * (1 - (Math.floor(Math.random() * 10 + 25) / 100)))
  }));

  return (
    <main style={{ flex: 1, backgroundColor: '#f5f5f5', padding: '40px 20px', minHeight: '100vh' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '40px', textAlign: 'center' }}>
          <h1 style={{ fontSize: '36px', color: '#d4a574', marginBottom: '10px' }}>🎉 Festival Offers</h1>
          <p style={{ fontSize: '16px', color: '#666' }}>Celebrate with amazing discounts on thousands of products</p>
        </div>

        {/* Banner */}
        <div style={{
          background: 'linear-gradient(135deg, #d4a574 0%, #8b6f47 100%)',
          color: '#fff',
          padding: '30px',
          borderRadius: '10px',
          marginBottom: '30px',
          textAlign: 'center'
        }}>
          <p style={{ fontSize: '20px', fontWeight: 'bold', margin: '0 0 10px 0' }}>
            🎊 Festival Special: Up to 35% OFF! 🎊
          </p>
          <p style={{ fontSize: '16px', margin: '0' }}>
            Celebrate with exclusive offers on all categories
          </p>
        </div>

        {/* Category Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '15px',
          marginBottom: '30px'
        }}>
          {['All', 'Electronics', 'Clothes', 'Kitchen', 'Sports'].map((category) => (
            <div
              key={category}
              onClick={() => {}}
              style={{
                backgroundColor: '#fff',
                padding: '15px',
                borderRadius: '8px',
                textAlign: 'center',
                cursor: 'pointer',
                border: '2px solid #d4a574',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#d4a574';
                e.currentTarget.style.color = '#fff';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#fff';
                e.currentTarget.style.color = '#000';
              }}
            >
              <p style={{ fontSize: '16px', fontWeight: 'bold', margin: 0 }}>{category}</p>
            </div>
          ))}
        </div>

        {/* Products Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
          gap: '20px',
          marginBottom: '40px'
        }}>
          {festivalProducts.map((product) => (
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
                  backgroundColor: '#d4a574',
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
                  <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#d4a574' }}>
                    ₹{product.dealPrice}
                  </span>
                  <span style={{ fontSize: '14px', color: '#999', textDecoration: 'line-through' }}>
                    ₹{product.originalPrice}
                  </span>
                </div>

                {/* Rating */}
                <div style={{ marginBottom: '10px', fontSize: '14px', color: '#ff9800' }}>
                  ⭐ {product.rating}
                </div>

                {/* Button */}
                <button
                  className="btn btn-warning"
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
                  🛍️ Shop Now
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

export default FestivalOffers;