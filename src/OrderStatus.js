import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { orderService } from './api';
import {
  ChevronDownIcon,
  RotateIcon,
  ArrowRightIcon,
  CartIcon,
  CheckCircleIcon,
  ClockIcon,
  TruckIcon,
  XIcon,
  SearchIcon,
} from './Icons';

const formatPrice = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

const statusStyles = {
  Confirmed: { pill: { background: '#e8f7ee', color: '#15803d' }, dot: '#16a34a' },
  Processing: { pill: { background: '#fff4e0', color: '#b45309' }, dot: '#f59e0b' },
  Shipped: { pill: { background: '#eaf2fb', color: '#1d4ed8' }, dot: '#2563eb' },
  Delivered: { pill: { background: '#e8f7ee', color: '#15803d' }, dot: '#16a34a' },
  Cancelled: { pill: { background: '#fdeaea', color: '#b91c1c' }, dot: '#dc2626' },
};

const paymentLabels = {
  credit_card: 'Credit Card',
  debit_card: 'Debit Card',
  upi: 'UPI',
  net_banking: 'Net Banking',
  cod: 'Cash on Delivery',
};

const stages = ['Confirmed', 'Processing', 'Shipped', 'Delivered'];

function OrderStatus() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState(null); // null = still loading
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [confirmingCancel, setConfirmingCancel] = useState(null);

  // Load my orders from the backend (guest or signed-in)
  useEffect(() => {
    let alive = true;
    orderService
      .list()
      .then((rows) => {
        if (alive) setOrders(Array.isArray(rows) ? rows : []);
      })
      .catch(() => {
        if (alive) setOrders([]);
      });
    return () => {
      alive = false;
    };
  }, []);

  const cancelOrder = async (orderId) => {
    setConfirmingCancel(null);
    // optimistic update, then persist through the API
    setOrders((prev) =>
      (prev || []).map((o) => (o.orderId === orderId ? { ...o, status: 'Cancelled' } : o))
    );
    try {
      await orderService.updateStatus(orderId, 'Cancelled');
    } catch {
      /* fallback path handled inside the service */
    }
  };

  /* ---------- stats ---------- */
  const stats = useMemo(() => {
    const list = orders || [];
    const active = list.filter((o) => ['Confirmed', 'Processing', 'Shipped'].includes(o.status));
    const delivered = list.filter((o) => o.status === 'Delivered');
    const spent = list
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.totalPrice, 0);
    return { total: list.length, active: active.length, delivered: delivered.length, spent };
  }, [orders]);

  /* ---------- filters ---------- */
  const counts = useMemo(() => {
    const list = orders || [];
    const map = { all: list.length };
    ['Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].forEach((s) => {
      map[s] = list.filter((o) => o.status === s).length;
    });
    return map;
  }, [orders]);

  const filters = ['all', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].filter(
    (s) => s === 'all' || counts[s] > 0
  );

  const visibleOrders = useMemo(() => {
    const list = orders || [];
    const q = search.trim().toLowerCase();
    return list.filter((o) => {
      const statusOk = filter === 'all' || o.status === filter;
      const searchOk =
        !q ||
        String(o.orderId).includes(q) ||
        (o.productName || '').toLowerCase().includes(q);
      return statusOk && searchOk;
    });
  }, [orders, filter, search]);

  /* ---------- loading ---------- */
  if (orders === null) {
    return (
      <main className="page">
        <div className="container-page" style={{ maxWidth: 980 }}>
          <div className="card-panel empty-state">
            <div className="gw-spinner" style={{ marginBottom: 14 }} />
            <h3>Loading your orders…</h3>
          </div>
        </div>
      </main>
    );
  }

  /* ---------- empty state ---------- */
  if (orders.length === 0) {
    return (
      <main className="page">
        <div className="container-page" style={{ maxWidth: 920 }}>
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span className="crumb-sep">/</span>
            <span className="crumb-current">My Orders</span>
          </nav>
          <h1 className="page-title">My Orders</h1>
          <p className="page-subtitle">Track your orders and their current status</p>
          <div className="card-panel empty-state" style={{ marginTop: 22 }}>
            <div className="empty-icon"><CartIcon size={30} /></div>
            <h3>No orders yet</h3>
            <p>Orders you place will show up here with live status updates.</p>
            <button type="button" className="btn-brand" onClick={() => navigate('/')}>
              Start Shopping <ArrowRightIcon size={15} />
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="page">
      <div className="container-page" style={{ maxWidth: 980 }}>
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span className="crumb-sep">/</span>
          <span className="crumb-current">My Orders</span>
        </nav>

        <h1 className="page-title">My Orders</h1>
        <p className="page-subtitle">Track your orders and their current status</p>

        {/* Stats */}
        <div className="stats-row">
          <div className="card-panel stat-card">
            <div className="stat-label">Total Orders</div>
            <div className="stat-value">{stats.total}</div>
          </div>
          <div className="card-panel stat-card">
            <div className="stat-label">In Progress</div>
            <div className="stat-value" style={{ color: 'var(--accent-dark)' }}>{stats.active}</div>
          </div>
          <div className="card-panel stat-card">
            <div className="stat-label">Delivered</div>
            <div className="stat-value" style={{ color: 'var(--success)' }}>{stats.delivered}</div>
          </div>
          <div className="card-panel stat-card">
            <div className="stat-label">Total Spent</div>
            <div className="stat-value" style={{ color: 'var(--primary)' }}>{formatPrice(stats.spent)}</div>
          </div>
        </div>

        {/* Toolbar: filters + search */}
        <div className="order-toolbar">
          <div className="chip-tabs" role="tablist" aria-label="Filter orders by status">
            {filters.map((s) => (
              <button
                key={s}
                type="button"
                role="tab"
                aria-selected={filter === s}
                className={`chip-tab${filter === s ? ' active' : ''}`}
                onClick={() => setFilter(s)}
              >
                {s === 'all' ? 'All' : s}
                <span className="chip-count">{counts[s]}</span>
              </button>
            ))}
          </div>
          <div className="toolbar-search">
            <SearchIcon size={15} />
            <input
              type="text"
              className="input"
              placeholder="Search by order ID or product…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search orders"
            />
          </div>
        </div>

        {/* Orders list */}
        {visibleOrders.length === 0 ? (
          <div className="card-panel empty-state">
            <div className="empty-icon"><SearchIcon size={26} /></div>
            <h3>No matching orders</h3>
            <p>Try a different search or filter.</p>
          </div>
        ) : (
          visibleOrders.map((order) => {
            const style = statusStyles[order.status] || {
              pill: { background: '#eef1f5', color: '#475569' },
              dot: '#64748b',
            };
            const isExpanded = expandedOrder === order.orderId;

            return (
              <div key={order.orderId} className="card-panel order-card">
                {/* Order header */}
                <div
                  className="order-head"
                  onClick={() => setExpandedOrder(isExpanded ? null : order.orderId)}
                  role="button"
                  aria-expanded={isExpanded}
                >
                  <div>
                    <div className="order-id">Order #{order.orderId}</div>
                    <div className="order-date">
                      Placed on {order.orderDate} at {order.orderTime}
                    </div>
                  </div>

                  <div className="order-side">
                    <span className="order-amount">{formatPrice(order.totalPrice)}</span>
                    <span className="status-pill" style={style.pill}>
                      <span className="status-dot" style={{ background: style.dot }} />
                      {order.status}
                    </span>
                    <span style={{ color: 'var(--faint)', display: 'inline-flex' }}>
                      <ChevronDownIcon
                        size={18}
                        style={{ transform: isExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }}
                      />
                    </span>
                  </div>
                </div>

                {/* Expanded details */}
                {isExpanded && (
                  <div className="order-body">
                    <div className="spec-grid" style={{ marginBottom: 18 }}>
                      <div>
                        <div className="spec-label">Product</div>
                        <div className="spec-value">{order.productName}</div>
                      </div>
                      <div>
                        <div className="spec-label">Quantity</div>
                        <div className="spec-value">{order.quantity}</div>
                      </div>
                      <div>
                        <div className="spec-label">Amount Paid</div>
                        <div className="spec-value">{formatPrice(order.productPrice)}</div>
                      </div>
                      <div>
                        <div className="spec-label">Payment</div>
                        <div className="spec-value" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          {paymentLabels[order.paymentMethod] || order.paymentMethod}
                          {order.paymentStatus === 'Paid' && (
                            <span className="status-pill" style={{ background: 'var(--success-soft)', color: '#15803d' }}>
                              <span className="status-dot" style={{ background: '#16a34a' }} />
                              Paid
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

                    <div className="spec-grid" style={{ marginBottom: 18 }}>
                      <div>
                        <div className="spec-label">Delivery Address</div>
                        <div className="spec-value" style={{ fontWeight: 500, lineHeight: 1.6 }}>
                          {order.deliveryAddress}
                        </div>
                      </div>
                      <div>
                        <div className="spec-label">Estimated Delivery</div>
                        <div className="spec-value">
                          {order.status === 'Cancelled' ? '—' : order.estimatedDelivery}
                        </div>
                      </div>
                    </div>

                    {/* Timeline */}
                    <div className="timeline">
                      <h5>Order Timeline</h5>

                      <div className="tl-item">
                        <span className="tl-dot" style={{ background: '#16a34a', color: '#fff' }}>
                          <CheckCircleIcon size={13} />
                        </span>
                        <div>
                          <b>Order Confirmed</b>
                          <span>{order.orderDate} at {order.orderTime}</span>
                        </div>
                      </div>

                      {order.status !== 'Cancelled' &&
                        ['Processing', 'Shipped', 'Delivered'].map((stage, i) => {
                          const reached = stages.indexOf(order.status) >= stages.indexOf(stage);
                          if (!reached) return null;
                          const meta = [
                            'Your order is being prepared',
                            'Your order is on the way',
                            'Order delivered successfully',
                          ][i];
                          const StageIcon = [ClockIcon, TruckIcon, CheckCircleIcon][i];
                          const colors = ['#f59e0b', '#2563eb', '#16a34a'];
                          return (
                            <div className="tl-item" key={stage}>
                              <span className="tl-dot" style={{ background: colors[i], color: '#fff' }}>
                                <StageIcon size={13} />
                              </span>
                              <div>
                                <b>{stage}</b>
                                <span>{meta}</span>
                              </div>
                            </div>
                          );
                        })}

                      {order.status === 'Cancelled' && (
                        <div className="tl-item">
                          <span className="tl-dot" style={{ background: '#dc2626', color: '#fff' }}>
                            <XIcon size={12} />
                          </span>
                          <div>
                            <b>Order Cancelled</b>
                            <span>Refund of {formatPrice(order.totalPrice)} will be credited within 5–7 business days</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', gap: 12, marginTop: 18, flexWrap: 'wrap', alignItems: 'center' }}>
                      {['Confirmed', 'Processing'].includes(order.status) &&
                        (confirmingCancel === order.orderId ? (
                          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', flex: 1 }}>
                            <span style={{ fontSize: 13, color: 'var(--danger)', fontWeight: 700 }}>
                              Cancel this order?
                            </span>
                            <button
                              type="button"
                              className="btn-brand btn-sm"
                              onClick={() => cancelOrder(order.orderId)}
                            >
                              Yes, cancel it
                            </button>
                            <button
                              type="button"
                              className="btn-outline btn-sm"
                              onClick={() => setConfirmingCancel(null)}
                            >
                              Keep it
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="btn-outline btn-sm"
                            style={{ flex: 1, borderColor: '#f3b6b6', color: 'var(--danger)' }}
                            onClick={() => setConfirmingCancel(order.orderId)}
                          >
                            <XIcon size={14} /> Cancel Order
                          </button>
                        ))}

                      {['Confirmed', 'Processing', 'Shipped'].includes(order.status) && (
                        <button
                          type="button"
                          className="btn-outline-accent btn-sm"
                          style={{ flex: 1 }}
                          onClick={() => navigate(`/returns/${order.orderId}`)}
                        >
                          <RotateIcon size={14} /> Request Return
                        </button>
                      )}

                      {order.status === 'Delivered' && (
                        <span className="status-pill" style={{ background: 'var(--success-soft)', color: '#15803d', flex: 1, justifyContent: 'center' }}>
                          <CheckCircleIcon size={13} /> This order is complete
                        </span>
                      )}

                      <button
                        type="button"
                        className="btn-outline btn-sm"
                        style={{ flex: 1 }}
                        onClick={() => navigate('/')}
                      >
                        Continue Shopping
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}

        <div style={{ marginTop: 26, textAlign: 'center' }}>
          <Link to="/" className="btn-ghost">← Back to home</Link>
        </div>
      </div>
    </main>
  );
}

export default OrderStatus;
