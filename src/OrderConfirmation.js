import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { orderService } from './api';
import Confetti from './Confetti';
import {
  CheckCircleIcon,
  InfoIcon,
  MapPinIcon,
  CreditCardIcon,
  TruckIcon,
  ArrowRightIcon,
} from './Icons';

const formatPrice = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

const paymentLabels = {
  credit_card: 'Credit Card',
  debit_card: 'Debit Card',
  upi: 'UPI',
  net_banking: 'Net Banking',
  cod: 'Cash on Delivery',
};

function OrderConfirmation() {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    let alive = true;
    setOrder(null);
    setMissing(false);
    orderService
      .get(orderId)
      .then((found) => {
        if (alive) setOrder(found);
      })
      .catch(() => {
        if (alive) setMissing(true);
      });
    return () => {
      alive = false;
    };
  }, [orderId]);

  if (missing) {
    return (
      <main className="page">
        <div className="container-page">
          <div className="card-panel empty-state">
            <h3>Order not found</h3>
            <p>We could not find this order in your account.</p>
            <Link to="/order-status" className="btn-brand">View My Orders</Link>
          </div>
        </div>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="page">
        <div className="container-page">
          <div className="card-panel empty-state">
            <div className="gw-spinner" style={{ marginBottom: 14 }} />
            <h3>Confirming your order…</h3>
          </div>
        </div>
      </main>
    );
  }

  const hasItems = Array.isArray(order.items) && order.items.length > 1;

  return (
    <main className="page">
      <Confetti />
      <div className="container-page" style={{ maxWidth: 820 }}>
        <div className="card-panel" style={{ overflow: 'hidden' }}>
          {/* Success hero */}
          <div className="confirm-hero">
            <div className="hero-icon"><CheckCircleIcon size={32} /></div>
            <h1>Order Placed Successfully!</h1>
            <p>Thank you for shopping with us. A confirmation has been sent to your email.</p>
            <p style={{ marginTop: 8 }}>
              Order <span className="confirm-order-id">#{order.orderId}</span>
            </p>
          </div>

          {/* Details */}
          <div style={{ padding: 24 }}>
            <div className="spec-grid" style={{ marginBottom: 20 }}>
              <div>
                <div className="spec-label">Order ID</div>
                <div className="spec-value">#{order.orderId}</div>
              </div>
              <div>
                <div className="spec-label">Order Date</div>
                <div className="spec-value">{order.orderDate} at {order.orderTime}</div>
              </div>
            </div>

            {/* Items (multi-item orders) */}
            {hasItems && (
              <div style={{ marginBottom: 20 }}>
                <div className="spec-label" style={{ marginBottom: 8 }}>Items</div>
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 12,
                      padding: '8px 12px',
                      background: 'var(--bg)',
                      borderRadius: 9,
                      marginBottom: 6,
                      fontSize: 13.5,
                    }}
                  >
                    <span style={{ fontWeight: 600 }}>
                      {item.title} <span style={{ color: 'var(--muted)', fontWeight: 500 }}>× {item.qty}</span>
                    </span>
                    <b>{formatPrice(item.price * item.qty)}</b>
                  </div>
                ))}
              </div>
            )}

            {/* Single-item orders keep the original fields */}
            {!hasItems && (
              <div className="spec-grid" style={{ marginBottom: 20 }}>
                <div>
                  <div className="spec-label">Product</div>
                  <div className="spec-value">{order.productName}</div>
                </div>
                <div>
                  <div className="spec-label">Quantity</div>
                  <div className="spec-value">{order.quantity}</div>
                </div>
              </div>
            )}

            <div className="spec-grid" style={{ marginBottom: 20 }}>
              <div>
                <div className="spec-label">Total Amount</div>
                <div className="spec-value" style={{ color: 'var(--primary)' }}>
                  {formatPrice(order.totalPrice)}
                </div>
              </div>
              <div>
                <div className="spec-label">Status</div>
                <div className="spec-value" style={{ color: 'var(--success)' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <CheckCircleIcon size={15} /> {order.status}
                  </span>
                </div>
              </div>
            </div>

            <div className="spec-grid" style={{ marginBottom: 20 }}>
              <div>
                <div className="spec-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <MapPinIcon size={12} /> Delivery Address
                </div>
                <div className="spec-value" style={{ fontWeight: 500, lineHeight: 1.6 }}>
                  {order.deliveryAddress}
                </div>
              </div>
              <div>
                <div className="spec-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <CreditCardIcon size={12} /> Payment
                </div>
                <div className="spec-value" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  {paymentLabels[order.paymentMethod] || order.paymentMethod}
                  {order.paymentStatus === 'Paid' && (
                    <span className="status-pill" style={{ background: 'var(--success-soft)', color: '#15803d' }}>
                      <span className="status-dot" style={{ background: '#16a34a' }} />
                      Paid Online
                    </span>
                  )}
                  {order.paymentStatus === 'Pay on Delivery' && (
                    <span className="status-pill" style={{ background: '#fff4e0', color: '#b45309' }}>
                      <span className="status-dot" style={{ background: '#f59e0b' }} />
                      Pay on Delivery
                    </span>
                  )}
                </div>
                {order.paymentInstrument && (
                  <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 2 }}>
                    {order.paymentInstrument}
                  </div>
                )}
              </div>
            </div>

            <div className="spec-grid">
              <div>
                <div className="spec-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <TruckIcon size={12} /> Estimated Delivery
                </div>
                <div className="spec-value">{order.estimatedDelivery}</div>
              </div>
              {order.transactionId && (
                <div>
                  <div className="spec-label">Transaction ID</div>
                  <div className="spec-value">#{order.transactionId}</div>
                </div>
              )}
            </div>

            {/* Info note */}
            <div className="alert-info" style={{ marginTop: 20, marginBottom: 0 }}>
              <InfoIcon size={16} />
              <span>
                <strong>What's next?</strong> You can track this order anytime from
                the Order Status page.
              </span>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: 12, marginTop: 22, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-brand btn-lg"
                style={{ flex: 1 }}
                onClick={() => navigate('/')}
              >
                Continue Shopping
              </button>
              <button
                type="button"
                className="btn-outline btn-lg"
                style={{ flex: 1 }}
                onClick={() => navigate('/order-status')}
              >
                View My Orders <ArrowRightIcon size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default OrderConfirmation;
