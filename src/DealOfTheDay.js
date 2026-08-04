import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { products } from './products';

function DealOfTheDay() {
  const navigate = useNavigate();
  
  // Select special deals (every 6th product gets 40-50% off)
  const dealsProducts = products.filter((_, index) => index % 6 === 0).map(product => ({
    ...product,
    originalPrice: product.price,
    discount: Math.floor(Math.random() * 10 + 40), // 40-50% discount
    dealPrice: Math.floor(product.price * (1 - (Math.floor(Math.random() * 10 + 40) / 100)))
  }));

  const getTimeLeft = () => {
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    tomorrow.setHours(0, 0, 0, 0);
    
    const diff = tomorrow - now;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    return `${hours}h ${minutes}m`;
  };

  return (
    <main style={{ flex: 1, backgroundColor: '#f5f5f5', padding: '40px 20px', minHeight: '100vh' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '40px', textAlign: 'center' }}>
          <h1 style={{ fontSize: '36px', color: '#e01d16', marginBottom: '10px' }}>⏰ Deal of the Day</h1>
          <p style={{ fontSize: '16px', color: '#666' }}>Exclusive limited-time offers ending in {getTimeLeft()}</p>
        </div>

        {/* Timer Banner */}
        <div style={{
          backgroundColor: '#e01d16',
          color: '#fff',
          padding: '20px',
          borderRadius: '10px',
          marginBottom: '30px',
          textAlign: 'center'
        }}>
          <p style={{ fontSize: '18px', fontWeight: 'bold', margin: 0 }}>
            ⚡ Flash Sale Active! Hurry, Limited Stock Available ⚡
          </p>
          <p style={{ fontSize: '14px', margin: '5px 0 0 0' }}>
            Offer expires in: {getTimeLeft()}
          </p>
        </div>

        {/* Products Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
          gap: '20px',
          marginBottom: '40px'
        }}>
          {dealsProducts.map((product) => (
            <div
              key={product.id}
              onClick={() => navigate(`/product/${product.id}`)}
              style={{
                backgroundColor: '#fff',
                borderRadius: '10px',
                overflow: 'hidden',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                cursor: 'pointer',
                transition: 'transform 0.2s',
                border: '2px solid #e01d16'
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
                  backgroundColor: '#e01d16',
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

                {/* Price Section */}
                <div style={{ marginBottom: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{
                      fontSize: '20px',
                      fontWeight: 'bold',
                      color: '#e01d16'
                    }}>
                      ₹{product.dealPrice}
                    </span>
                    <span style={{
                      fontSize: '14px',
                      color: '#999',
                      textDecoration: 'line-through'
                    }}>
                      ₹{product.originalPrice}
                    </span>
                  </div>
                </div>

                {/* Rating */}
                <div style={{ marginBottom: '10px', fontSize: '14px', color: '#ff9800' }}>
                  ⭐ {product.rating} ({product.reviews} reviews)
                </div>

                {/* Stock Status */}
                <div style={{
                  backgroundColor: '#fff3cd',
                  padding: '8px',
                  borderRadius: '5px',
                  marginBottom: '10px',
                  fontSize: '12px',
                  color: '#856404',
                  textAlign: 'center'
                }}>
                  🔥 Only {Math.floor(Math.random() * 8 + 2)} left in stock!
                </div>

                {/* Buy Button */}
                <button
                  className="btn btn-danger"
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
                  🛒 Buy Now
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

export default DealOfTheDay;