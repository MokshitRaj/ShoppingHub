import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { products } from './products';
import { useCart } from './CartContext';


function ProductDetails() {
  const navigate = useNavigate(); 
  const { id } = useParams();
  const [pincode, setPincode] = useState('');
  const [pinMsg, setPinMsg] = useState('');
  const { addToCart } = useCart();

  const product = products.find(p => p.id == parseInt(id));
  if (!product) return <h2 style={{ textAlign: 'center', padding: '40px' }}>Product not found!</h2>;

  const checkPincode = () => {
    if (pincode.length == 6) {
      setPinMsg('✅ Delivery available in 2-5 days');
    } else {
      setPinMsg('❌ Enter valid 6 digit pincode');
    }
  };
  
  return (
    <main style={{ flex: 1, backgroundColor: '#f0f4f8', padding: '20px' }}>
      <div style={{ maxWidth: '1500px', margin: '0 auto' }}>

        {/* Top Card */}
        <div style={{ backgroundColor: '#fff', borderRadius: '10px', padding: '24px', boxShadow: '0 2px 6px rgba(0,0,0,0.1)', marginBottom: '16px' }}>
          <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap' }}>

            {/* Image */}
            <div style={{ width: '350px', height: '350px', backgroundColor: '#f5f5f5', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999', border: '1px solid #ddd', flexShrink: 0 }}>
              NO IMAGES ⚠️ 
            </div>

            {/* Details */}
            <div style={{ flex: 1 }}>
              <h2 style={{ fontSize: '20px', marginBottom: '4px' }}>{product.title}</h2>
              <p style={{ color: '#4a90d9', fontSize: '13px', marginBottom: '4px' }}>{product.brand}</p>

              {/* Price */}
              <div style={{ marginBottom: '12px' }}>
                <span style={{ fontSize: '26px', fontWeight: 'bold' }}>₹{product.price} </span>
                <span style={{ textDecoration: 'line-through', color: '#999' }}>₹{product.originalPrice} </span>
                <span style={{ color: 'green', fontWeight: 'bold' }}>{product.discount}% OFF</span>
                <p style={{ color: '#777', fontSize: '12px', marginTop: '2px' }}>Inclusive of all taxes</p>
              </div>

              {/* Info */}
              <p style={{ fontSize: '13px', marginBottom: '4px' }}>📦 Size: {product.size}</p>
              <p style={{ fontSize: '13px', marginBottom: '4px' }}>🎨 Color: {product.color}</p>
              <p style={{ fontSize: '13px', marginBottom: '12px' }}>🛡️ Warranty: {product.warranty}</p>
              <p style={{ fontSize: '13px', color: 'green', marginBottom: '12px' }}>✅ {product.stock}</p>

              {/* Pincode */}
              <div style={{ display: 'flex', gap: '8px', marginBottom: '6px' }}>
                <input
                  type="text"
                  placeholder="Enter pincode"
                  value={pincode}
                  maxLength={6}
                  onChange={(e) => setPincode(e.target.value)}
                  style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '13px', width: '160px' }}
                />
                <button onClick={checkPincode} style={{ padding: '8px 14px', border: '1px solid #4a90d9', borderRadius: '6px', color: '#4a90d9', backgroundColor: '#fff', cursor: 'pointer' }}>
                  Check
                </button>
              </div>
              {pinMsg && <p style={{ fontSize: '12px', marginBottom: '12px' }}>{pinMsg}</p>}

              {/* Delivery */}
              <p style={{ fontSize: '13px', color: 'green', marginBottom: '16px' }}>🚚 {product.delivery}</p>

              {/* Buttons */}
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => addToCart(product)}
                  style={{ flex: 1, padding: '10px', border: '2px solid #f0a500', borderRadius: '6px', backgroundColor: '#fff', color: '#f0a500', fontWeight: 'bold', cursor: 'pointer' }}>
                  ADD TO CART
                </button>

                <button 
                  onClick={() => navigate(`/checkout/${id}`)}
                  style={{ flex: 1, padding: '10px', border: 'none', borderRadius: '6px', backgroundColor: '#f0a500', color: '#fff', fontWeight: 'bold', cursor: 'pointer' }}>
                  BUY NOW
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Description Card */}
        <div style={{ backgroundColor: '#fff', borderRadius: '10px', padding: '24px', boxShadow: '0 2px 6px rgba(0,0,0,0.1)', marginBottom: '16px' }}>
          <h4 style={{ marginBottom: '10px' }}>Product Description</h4>
          <p style={{ fontSize: '14px', color: '#555', lineHeight: '1.8' }}>{product.description}</p>
        </div>

        {/* Features Card */}
        <div style={{ backgroundColor: '#fff', borderRadius: '10px', padding: '24px', boxShadow: '0 2px 6px rgba(0,0,0,0.1)', marginBottom: '16px' }}>
          <h4 style={{ marginBottom: '10px' }}>Key Features</h4>
          <ul style={{ paddingLeft: '20px', fontSize: '14px', color: '#555', lineHeight: '2' }}>
            {product.features.map((f, i) => <li key={i}>{f}</li>)}
          </ul>
        </div>

        {/* Product Details Table */}
        <div style={{ backgroundColor: '#fff', borderRadius: '10px', padding: '24px', boxShadow: '0 2px 6px rgba(0,0,0,0.1)', marginBottom: '16px' }}>
          <h4 style={{ marginBottom: '10px' }}>Product Details</h4>
          <table style={{ width: '100%', fontSize: '14px', borderCollapse: 'collapse' }}>
            <tbody>
              {[
                ['Brand', product.brand],
                ['Size', product.size],
                ['Color', product.color],
                ['Material', product.material],
                ['Rating', product.rating + ' ⭐'],
                ['Total Reviews', product.reviews],
                ['Warranty', product.warranty],
                ['Delivery', product.delivery],
                ['Stock', product.stock],
              ].map(([key, val]) => (
                <tr key={key} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '10px', color: '#888', width: '160px' }}>{key}</td>
                  <td style={{ padding: '10px', color: '#333' }}>{val}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}

export default ProductDetails;  