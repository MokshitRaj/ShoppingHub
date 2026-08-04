import React from 'react';
import { useNavigate } from 'react-router-dom';

function ProductCard({ product }) {
  const navigate = useNavigate();

  return (
    <div
      style={{
        width: '300px',
        height: '160px',
        borderRadius: '10px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
        backgroundColor: '#fff',
        padding: '8px',
        cursor: 'pointer',
        transition: 'transform 0.2s',
      }}
        onClick={() => navigate(`/product/${product.id}`)}
        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.03)'}
        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
    >
      {/* Grey box */}
      <div style={{
        width: '100%', height: '80px', backgroundColor: '#e0e0e0',
        borderRadius: '6px', marginBottom: '8px', display: 'flex',
        alignItems: 'center', justifyContent: 'center', color: '#999', fontSize: '13px'
      }}>
         NO IMAGES ⚠️
      </div>

      {/* Title */}   
      <p style={{ fontSize: '13px', color: '#333', margin: '0 0 4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        {product.title}
      </p>

      {/* Price */}
      <div>
        <span style={{ fontWeight: 'bold', fontSize: '14px' }}>₹{product.price} </span>
        <span style={{ textDecoration: 'line-through', color: '#999', fontSize: '12px' }}>₹{product.originalPrice} </span>
        <span style={{ color: 'green', fontSize: '12px' }}>{product.discount}% off</span>
      </div>
    </div>
  );
}

export default ProductCard;