import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { orderService, returnService } from './api';
import { CheckCircleIcon, InfoIcon, RotateIcon, ArrowLeftIcon } from './Icons';

const formatPrice = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

const returnReasons = [
  { value: 'damaged', label: 'Product damaged' },
  { value: 'defective', label: 'Product defective' },
  { value: 'not_as_described', label: 'Not as described' },
  { value: 'changed_mind', label: 'Changed my mind' },
  { value: 'wrong_item', label: 'Wrong item received' },
  { value: 'better_price', label: 'Found a better price' },
  { value: 'other', label: 'Other' },
];

function Returns() {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [returnReason, setReturnReason] = useState('');
  const [comments, setComments] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState('');
  const [returned, setReturned] = useState(null);

  useEffect(() => {
    let alive = true;
    orderService
      .get(orderId)
      .then((found) => {
        if (alive) setOrder(found);
      })
      .catch(() => {
        if (alive) setNotFound(true);
      });
    return () => {
      alive = false;
    };
  }, [orderId]);

  const validateForm = () => {
    if (!returnReason) {
      setErrors('Please select a reason for the return.');
      return false;
    }
    if (comments.trim().length < 10) {
      setErrors('Please provide at least 10 characters of explanation.');
      return false;
    }
    return true;
  };

  const handleSubmitReturn = () => {
    setErrors('');
    if (!validateForm()) return;

    setLoading(true);

    const reasonLabel = returnReasons.find((r) => r.value === returnReason)?.label;

    // Save the return request through the API
    returnService
      .create({
        orderId: Number(orderId),
        reason: returnReason,
        reasonLabel,
        comments: comments.trim(),
      })
      .then((created) => {
        setReturned({ ...created, reasonLabel: created.reason || reasonLabel });
        setLoading(false);
        setSubmitted(true);
      })
      .catch((err) => {
        setLoading(false);
        setErrors(err.message || 'Could not submit the return request. Please try again.');
      });
  };

  if (notFound) {
    return (
      <main className="page">
        <div className="container-page">
          <div className="card-panel empty-state">
            <h3>Order not found</h3>
            <p>We could not find this order, so a return cannot be initiated.</p>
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
            <h3>Loading order details…</h3>
          </div>
        </div>
      </main>
    );
  }

  /* ---- Success view ---- */
  if (submitted) {
    return (
      <main className="page">
        <div className="container-page" style={{ maxWidth: 640 }}>
          <div className="card-panel" style={{ overflow: 'hidden' }}>
            <div className="confirm-hero">
              <div className="hero-icon"><CheckCircleIcon size={32} /></div>
              <h1>Return Request Submitted</h1>
              <p>We will review your request and arrange a pickup shortly.</p>
            </div>

            <div style={{ padding: 24 }}>
              <div className="spec-grid" style={{ marginBottom: 20 }}>
                <div>
                  <div className="spec-label">Order ID</div>
                  <div className="spec-value">#{order.orderId}</div>
                </div>
                <div>
                  <div className="spec-label">Return Reason</div>
                  <div className="spec-value">{returned?.reasonLabel}</div>
                </div>
                <div>
                  <div className="spec-label">Product</div>
                  <div className="spec-value">{order.productName}</div>
                </div>
                <div>
                  <div className="spec-label">Refund Amount</div>
                  <div className="spec-value" style={{ color: 'var(--primary)' }}>
                    {formatPrice(order.productPrice)}
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: 20 }}>
                <div className="spec-label" style={{ marginBottom: 4 }}>Your Comments</div>
                <p style={{ fontSize: 13.5, lineHeight: 1.7, color: 'var(--text-soft)' }}>{returned?.comments}</p>
              </div>

              <div className="alert-info" style={{ marginBottom: 20 }}>
                <InfoIcon size={16} />
                <span>
                  <strong>Pickup:</strong> our courier partner will collect the item
                  within {returned?.pickupDate}. Please keep the product ready with its packaging.
                </span>
              </div>

              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn-brand btn-lg"
                  style={{ flex: 1 }}
                  onClick={() => navigate('/order-status')}
                >
                  View All Orders
                </button>
                <button
                  type="button"
                  className="btn-outline btn-lg"
                  style={{ flex: 1 }}
                  onClick={() => navigate('/')}
                >
                  Back to Home
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  /* ---- Form view ---- */
  return (
    <main className="page">
      <div className="container-page" style={{ maxWidth: 720 }}>
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span className="crumb-sep">/</span>
          <Link to="/order-status">My Orders</Link>
          <span className="crumb-sep">/</span>
          <span className="crumb-current">Return Request</span>
        </nav>

        <div className="card-panel" style={{ padding: 26 }}>
          <div className="section-head" style={{ marginBottom: 18 }}>
            <h1 className="section-title">Return a Product</h1>
          </div>

          {/* Order info */}
          <div
            style={{
              background: 'var(--bg)',
              borderRadius: 12,
              padding: 16,
              marginBottom: 22,
            }}
          >
            <div className="spec-label" style={{ marginBottom: 4 }}>Order #{order.orderId}</div>
            <div style={{ fontSize: 16, fontWeight: 800, marginBottom: 4 }}>{order.productName}</div>
            <div style={{ fontSize: 13.5, color: 'var(--muted)' }}>
              Amount paid: <b style={{ color: 'var(--text)' }}>{formatPrice(order.productPrice)}</b>
            </div>
          </div>

          {errors && (
            <div className="alert-error" role="alert"><span>✕</span> {errors}</div>
          )}

          {/* Reason */}
          <div style={{ marginBottom: 20 }}>
            <label className="field-label" htmlFor="reason">Reason for return *</label>
            <select
              id="reason"
              className="input"
              value={returnReason}
              onChange={(e) => setReturnReason(e.target.value)}
            >
              <option value="">Select a reason</option>
              {returnReasons.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>

          {/* Comments */}
          <div style={{ marginBottom: 22 }}>
            <label className="field-label" htmlFor="comments">
              Tell us more (at least 10 characters) *
            </label>
            <textarea
              id="comments"
              className="input"
              rows={5}
              placeholder="Please describe the issue in detail…"
              value={comments}
              onChange={(e) => setComments(e.target.value)}
            />
            <span className="field-hint">{comments.trim().length} characters</span>
          </div>

          <div className="alert-info" style={{ marginBottom: 22 }}>
            <InfoIcon size={16} />
            <span>
              <strong>Return process:</strong> once approved, we arrange a doorstep
              pickup. Refunds are processed within 5–7 business days after the item
              is received.
            </span>
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn-accent btn-lg"
              style={{ flex: 1 }}
              disabled={loading}
              onClick={handleSubmitReturn}
            >
              <RotateIcon size={16} />
              {loading ? 'Submitting…' : 'Submit Return Request'}
            </button>
            <button
              type="button"
              className="btn-outline btn-lg"
              style={{ flex: 1 }}
              disabled={loading}
              onClick={() => navigate('/order-status')}
            >
              <ArrowLeftIcon size={15} /> Back to Orders
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

export default Returns;
