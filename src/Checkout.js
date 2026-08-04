import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { products } from './products';

function Checkout() {
  const navigate = useNavigate();
  const { id } = useParams();
  
  // State variables
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState('');

  // Get product details
  const product = products.find(p => p.id == parseInt(id));
  if (!product) return <h2 style={{ textAlign: 'center', padding: '40px' }}>Product not found!</h2>;

  // Validate form
  const validateForm = () => {
    if (!address.trim()) {
      setErrors('❌ Please enter your delivery address');
      return false;
    }
    if (address.length < 10) {
      setErrors('❌ Address must be at least 10 characters');
      return false;
    }
    if (!paymentMethod || paymentMethod === '') {
      setErrors('❌ Please select a payment method');
      return false;
    }
    return true;
  };

  // Handle payment processing
  const handleProceedToPayment = () => {
    setErrors('');
    
    // Validate form first
    if (!validateForm()) {
      return;
    }

    // Start loading
    setLoading(true);

    // Simulate payment processing (2 seconds)
    setTimeout(() => {
      // Create order object
      const order = {
        orderId: Math.floor(Math.random() * 1000000),
        productId: id,
        productName: product.title,
        productPrice: product.price,
        quantity: 1,
        totalPrice: product.price,
        deliveryAddress: address,
        paymentMethod: paymentMethod,
        orderDate: new Date().toLocaleDateString(),
        orderTime: new Date().toLocaleTimeString(),
        status: 'Confirmed',
        estimatedDelivery: '3-5 business days'
      };

      // Save order to localStorage
      const existingOrders = JSON.parse(localStorage.getItem('orders')) || [];
      existingOrders.push(order);
      localStorage.setItem('orders', JSON.stringify(existingOrders));

      // Stop loading and redirect to confirmation page
      setLoading(false);
      navigate(`/order-confirmation/${order.orderId}`, { state: { order } });
    }, 2000);
  };
                                                                                                              
  return (
    <main style={{ flex: 1, backgroundColor: '#f5f5f5', padding: '40px 20px', minHeight: '90vh' }}>
      <div style={{
        backgroundColor: '#fff',
        borderRadius: '10px',
        padding: '30px',
        maxWidth: '800px',
        margin: '0 auto',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
      }}>
        <h2 style={{ textAlign: 'center', marginBottom: '30px', fontSize: '32px' }}>📦 Order Summary</h2>
        
        {/* Error Message Display */}
        {errors && (
          <div style={{
            backgroundColor: '#ffebee',
            color: '#c62828',
            padding: '15px',
            borderRadius: '8px',
            marginBottom: '20px',
            border: '1px solid #ef5350'
          }}>
            {errors}
          </div>
        )}

        {/* Product Details */}
        <div style={{
          backgroundColor: '#f9f9f9',
          padding: '50px',
          borderRadius: '8px',
          marginBottom: '20px',
          border: '1px solid #ddd'
        }}>
          <h4>Product Details</h4>
          <p><strong>Product:</strong> {product.title}</p>
          <p><strong>Product ID:</strong> {id}</p>
          <p><strong>Price:</strong> ₹{product.price}</p>
          <p><strong>Quantity:</strong> 1</p>
          <hr />
          <h4 style={{ color: '#e01d16', fontWeight: 'bold' }}>Total: ₹{product.price}</h4>
        </div>

        {/* Delivery Address */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ fontWeight: 'bold', marginBottom: '8px', display: 'block' }}>
            📍 Delivery Address
          </label>
          <input 
            type="text"
            placeholder="Enter your full address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="form-control"
            style={{ padding: '10px', marginBottom: '10px' }}
          />
          <small style={{ color: '#666' }}>Example: 123 Main St, New York, NY 10001</small>
        </div>

        {/* Payment Method */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ fontWeight: 'bold', marginBottom: '8px', display: 'block' }}>
            💸 Payment Method
          </label>
          <select 
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            className="form-control" 
            style={{ padding: '10px' }}
          >
            <option value="">-- Select Payment Method --</option>
            <option value="credit_card">💳 Credit Card</option>
            <option value="debit_card">🏦 Debit Card</option>
            <option value="upi">📱 UPI</option>
            <option value="net_banking">🏛️ Net Banking</option>
          </select>
        </div>

        {/* Proceed Button */}
        <button
          className="btn btn-success"
          disabled={loading}
          style={{ 
            width: '100%', 
            padding: '18px', 
            marginBottom: '10px', 
            fontWeight: 'bold', 
            fontSize: '18px',
            opacity: loading ? 0.7 : 1,
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
          onClick={handleProceedToPayment}
        >
          {loading ? '⏳ Processing Payment...' : '✅ Proceed to Payment'}
        </button>

        {/* Back Button */}
        <button
          className="btn btn-outline-secondary"
          disabled={loading}
          style={{ 
            width: '100%', 
            padding: '12px',
            opacity: loading ? 0.7 : 1,
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
          onClick={() => navigate(-1)}
        >
          ← Back to the Product
        </button>
      </div>
    </main>
  );
}

export default Checkout;