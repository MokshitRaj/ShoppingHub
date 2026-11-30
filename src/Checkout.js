import React, { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { products } from './products';
import { useCart } from './CartContext';
import ProductMedia from './ProductMedia';
import {
  CreditCardIcon,
  CheckIcon,
  CheckCircleIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  LockIcon,
  XIcon,
  InfoIcon,
} from './Icons';

const formatPrice = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

const paymentOptions = [
  { value: 'credit_card', label: 'Credit Card' },
  { value: 'debit_card', label: 'Debit Card' },
  { value: 'upi', label: 'UPI' },
  { value: 'net_banking', label: 'Net Banking' },
  { value: 'cod', label: 'Cash on Delivery' },
];

const banks = [
  'HDFC Bank',
  'ICICI Bank',
  'State Bank of India',
  'Axis Bank',
  'Kotak Mahindra Bank',
];

/* Popular UPI apps — picking one pre-fills a demo UPI ID */
const upiApps = [
  { id: 'gpay', name: 'Google Pay', color: '#1a73e8', letter: 'G', demoId: 'rahul@okhdfcbank' },
  { id: 'phonepe', name: 'PhonePe', color: '#5f259f', letter: 'P', demoId: 'rahul@ybl' },
  { id: 'paytm', name: 'Paytm', color: '#009fe3', letter: 'P', demoId: 'rahul@paytm' },
  { id: 'other', name: 'Any UPI App', color: '#64748b', letter: 'U', demoId: 'rahul@upi' },
];

/* Demo gateway rules — values that simulate a declined payment */
const DECLINE_CARD = '4000000000000002';
const DECLINE_UPI = 'fail@upi';
const WRONG_UPI_PIN = '0000';

function Checkout() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { cartItems, totalPrice } = useCart();

  const [step, setStep] = useState('details'); // 'details' | 'pay'
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState('');

  // Online payment fields
  const [card, setCard] = useState({ number: '', name: '', expiry: '', cvv: '' });
  const [upiId, setUpiId] = useState('');
  const [upiApp, setUpiApp] = useState(null);
  const [bank, setBank] = useState('');

  // Gateway modal:
  // { phase: 'auth' | 'processing' | 'upi-approve' | 'success' | 'failed',
  //   instrument, reason, txnId, pin, processingText }
  const [gateway, setGateway] = useState(null);

  // Cart mode (id === 'cart') or single-product mode
  const isCartMode = id === 'cart';
  const singleProduct = isCartMode ? null : products.find((p) => p.id === parseInt(id, 10));

  const methodLabel =
    paymentOptions.find((o) => o.value === paymentMethod)?.label || '';
  const isCard = paymentMethod === 'credit_card' || paymentMethod === 'debit_card';
  const isUpi = paymentMethod === 'upi';
  const isCod = paymentMethod === 'cod';

  const items = isCartMode ? cartItems : singleProduct ? [{ ...singleProduct, qty: 1 }] : [];
  const orderTotal = isCartMode
    ? totalPrice
    : items.reduce((s, i) => s + i.price * i.qty, 0);
  const orderQty = items.reduce((s, i) => s + i.qty, 0);
  const orderName =
    items.length === 0
      ? ''
      : items.length === 1
      ? items[0].title
      : `${items[0].title} + ${items.length - 1} more`;

  /* ---------- input formatters ---------- */
  const handleCardNumber = (value) => {
    const digits = value.replace(/\D/g, '').slice(0, 16);
    setCard((c) => ({ ...c, number: digits.replace(/(\d{4})(?=\d)/g, '$1 ') }));
  };

  const handleExpiry = (value) => {
    let d = value.replace(/\D/g, '').slice(0, 4);
    if (d.length > 2) d = `${d.slice(0, 2)}/${d.slice(2)}`;
    setCard((c) => ({ ...c, expiry: d }));
  };

  const handleCvv = (value) => {
    setCard((c) => ({ ...c, cvv: value.replace(/\D/g, '').slice(0, 4) }));
  };

  const selectUpiApp = (app) => {
    setUpiApp(app);
    setUpiId(app.demoId);
  };

  /* ---------- validation ---------- */
  const validateDetails = () => {
    if (!address.trim()) return 'Please enter your delivery address.';
    if (address.trim().length < 10) return 'Address must be at least 10 characters.';
    if (!paymentMethod) return 'Please select a payment method.';
    return '';
  };

  const validatePayment = () => {
    if (isCard) {
      if (card.number.replace(/\s/g, '').length !== 16) {
        return 'Enter a valid 16-digit card number.';
      }
      if (!card.name.trim()) return 'Enter the name printed on your card.';
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(card.expiry)) {
        return 'Enter a valid expiry date in MM/YY format.';
      }
      if (card.cvv.length < 3) return 'Enter the 3-digit CVV from the back of your card.';
    }
    if (isUpi && !/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(upiId.trim())) {
      return 'Enter a valid UPI ID (e.g. name@okbank) or pick an app above.';
    }
    if (paymentMethod === 'net_banking' && !bank) {
      return 'Please select your bank.';
    }
    return '';
  };

  /* ---------- payment plumbing ---------- */
  const paymentInstrument = () => {
    if (isCard) return `${methodLabel} •••• ${card.number.replace(/\s/g, '').slice(-4)}`;
    if (isUpi) return `UPI · ${upiId.trim()}${upiApp ? ` (${upiApp.name})` : ''}`;
    if (paymentMethod === 'net_banking') return `Net Banking · ${bank}`;
    return 'Cash on Delivery';
  };

  const logPaymentAttempt = (status, { txnId, reason, instrument }) => {
    try {
      const ledger = JSON.parse(localStorage.getItem('payments')) || [];
      ledger.push({
        txnId: txnId || null,
        method: methodLabel,
        instrument,
        amount: orderTotal,
        status,
        reason: reason || null,
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString(),
      });
      localStorage.setItem('payments', JSON.stringify(ledger));
    } catch {
      /* ledger is best-effort */
    }
  };

  const finalizeOrder = ({ paymentStatus, transactionId, instrument }) => {
    const order = {
      orderId: Math.floor(Math.random() * 1000000),
      productId: id,
      items: items.map(({ id: itemId, title, price, qty }) => ({ id: itemId, title, price, qty })),
      productName: orderName,
      productPrice: orderTotal,
      quantity: orderQty,
      totalPrice: orderTotal,
      deliveryAddress: address.trim(),
      paymentMethod,
      paymentInstrument: instrument,
      paymentStatus,
      transactionId,
      orderDate: new Date().toLocaleDateString(),
      orderTime: new Date().toLocaleTimeString(),
      status: 'Confirmed',
      estimatedDelivery: '3-5 business days',
    };

    const existingOrders = JSON.parse(localStorage.getItem('orders')) || [];
    existingOrders.push(order);
    localStorage.setItem('orders', JSON.stringify(existingOrders));

    navigate(`/order-confirmation/${order.orderId}`, { state: { order } });
  };

  const succeedPayment = (instrument) => {
    const txnId = `TXN${Math.floor(Math.random() * 900000000 + 100000000)}`;
    setGateway((g) => (g ? { ...g, phase: 'success', txnId } : g));
    logPaymentAttempt('Success', { txnId, instrument });
    setTimeout(() => {
      finalizeOrder({ paymentStatus: 'Paid', transactionId: txnId, instrument });
    }, 1800);
  };

  const failPayment = (reason, instrument) => {
    setGateway((g) => (g ? { ...g, phase: 'failed', reason } : g));
    logPaymentAttempt('Failed', { reason, instrument });
  };

  /* ---------- UPI approval pad ---------- */
  const pressDigit = (d) =>
    setGateway((g) =>
      g && g.phase === 'upi-approve' && g.pin.length < 4 ? { ...g, pin: g.pin + d } : g
    );

  const pressBackspace = () =>
    setGateway((g) => (g && g.phase === 'upi-approve' ? { ...g, pin: g.pin.slice(0, -1) } : g));

  const handleUpiApprove = () => {
    if (!gateway || gateway.pin.length !== 4) return;
    const instrument = gateway.instrument;
    setGateway((g) => ({ ...g, phase: 'processing', processingText: 'Verifying your UPI PIN…' }));
    setTimeout(() => {
      if (gateway.pin === WRONG_UPI_PIN) {
        failPayment('Incorrect UPI PIN. Please try again — or use another payment method.', instrument);
      } else {
        succeedPayment(instrument);
      }
    }, 1400);
  };

  const handleUpiDecline = () => {
    if (!gateway) return;
    failPayment('You declined the collect request in your UPI app.', gateway.instrument);
  };

  /* ---------- start payment ---------- */
  const handlePayNow = () => {
    const err = validatePayment();
    setErrors(err);
    if (err) return;

    const instrument = paymentInstrument();
    setGateway({
      phase: 'auth',
      instrument,
      reason: '',
      txnId: null,
      pin: '',
      processingText: 'Processing payment… do not close this window',
    });

    setTimeout(() => {
      if (isUpi && upiId.trim().toLowerCase() === DECLINE_UPI) {
        failPayment('The UPI collect request was rejected by the payer. Please check the UPI ID and try again.', instrument);
        return;
      }
      if (isUpi) {
        // Hand over to the simulated UPI app approval screen — wait for the user
        setGateway((g) => (g ? { ...g, phase: 'upi-approve' } : g));
        return;
      }
      // Cards / net banking resolve automatically
      setGateway((g) => (g ? { ...g, phase: 'processing' } : g));
      setTimeout(() => {
        if (isCard && card.number.replace(/\s/g, '') === DECLINE_CARD) {
          failPayment('Your card was declined by the issuing bank. Please try a different card.', instrument);
        } else {
          succeedPayment(instrument);
        }
      }, 1500);
    }, 1000);
  };

  const handlePlaceCod = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      finalizeOrder({
        paymentStatus: 'Pay on Delivery',
        transactionId: null,
        instrument: 'Cash on Delivery',
      });
    }, 1200);
  };

  /* ---------- flow ---------- */
  const handleContinueToPayment = () => {
    const err = validateDetails();
    setErrors(err);
    if (!err) {
      setStep('pay');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  /* ---------- guards ---------- */
  if (!isCartMode && !singleProduct) {
    return (
      <main className="page">
        <div className="container-page">
          <div className="card-panel empty-state">
            <h3>Product not found</h3>
            <p>This product is no longer available.</p>
            <Link to="/" className="btn-brand">Continue Shopping</Link>
          </div>
        </div>
      </main>
    );
  }

  if (isCartMode && cartItems.length === 0) {
    return (
      <main className="page">
        <div className="container-page">
          <div className="card-panel empty-state">
            <h3>Your cart is empty</h3>
            <p>Add products before checking out.</p>
            <Link to="/" className="btn-brand">Continue Shopping</Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="page">
      <div className="container-page" style={{ maxWidth: 1100 }}>
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span className="crumb-sep">/</span>
          <Link to={isCartMode ? '/cart' : `/product/${id}`}>
            {isCartMode ? 'Cart' : 'Product'}
          </Link>
          <span className="crumb-sep">/</span>
          <span className="crumb-current">Checkout</span>
        </nav>

        <h1 className="page-title">Checkout</h1>

        {/* Steps */}
        <div className="stepper" aria-hidden="true">
          <div className={step === 'details' ? 'step active' : 'step done'}>
            <span className="step-number">{step === 'details' ? '1' : <CheckIcon size={12} />}</span>
            <span className="step-text">Address</span>
          </div>
          <div className={step === 'pay' ? 'step active' : 'step'}>
            <span className="step-number">2</span>
            <span className="step-text">Payment</span>
          </div>
          <div className="step">
            <span className="step-number">3</span>
            <span className="step-text">Confirmation</span>
          </div>
        </div>

        <div className="checkout-layout">
          {/* Left column */}
          <div>
            {errors && (
              <div className="alert-error" role="alert"><span>✕</span> {errors}</div>
            )}

            {step === 'details' ? (
              <>
                {/* Address */}
                <div className="card-panel section">
                  <div className="section-head" style={{ marginBottom: 14 }}>
                    <h2 className="section-title">Delivery Address</h2>
                  </div>
                  <label className="field-label" htmlFor="address">Full address</label>
                  <textarea
                    id="address"
                    className="input"
                    rows={3}
                    placeholder="House no, street, area, city, state, pincode"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                  <span className="field-hint">Example: 221B Baker Street, London, NW1 6XE</span>
                </div>

                {/* Payment method */}
                <div className="card-panel section" style={{ marginTop: 18 }}>
                  <div className="section-head" style={{ marginBottom: 14 }}>
                    <h2 className="section-title">Payment Method</h2>
                  </div>
                  <div className="pay-options">
                    {paymentOptions.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        className={`pay-option${paymentMethod === opt.value ? ' selected' : ''}`}
                        onClick={() => setPaymentMethod(opt.value)}
                      >
                        <CreditCardIcon size={19} />
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <p className="field-hint" style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 12 }}>
                    <LockIcon size={13} /> Card, UPI and net banking payments are processed securely.
                  </p>
                </div>

                {/* Continue */}
                <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
                  <button
                    type="button"
                    className="btn-accent btn-lg"
                    style={{ flex: 1 }}
                    onClick={handleContinueToPayment}
                  >
                    Continue to Payment <ArrowRightIcon size={16} />
                  </button>
                  <button
                    type="button"
                    className="btn-outline btn-lg"
                    onClick={() => navigate(-1)}
                  >
                    <ArrowLeftIcon size={16} /> Back
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* Payment step */}
                <div className="card-panel section">
                  <div className="section-head" style={{ marginBottom: 14 }}>
                    <h2 className="section-title">
                      {isCod ? 'Review Your Order' : 'Complete Your Payment'}
                    </h2>
                    <span className="pay-method-chip">
                      <CreditCardIcon size={14} /> {methodLabel}
                    </span>
                  </div>

                  {isCard && (
                    <div className="pay-fields">
                      <div>
                        <label className="field-label" htmlFor="cardNumber">Card number</label>
                        <input
                          id="cardNumber"
                          className="input"
                          inputMode="numeric"
                          placeholder="1234 5678 9012 3456"
                          value={card.number}
                          onChange={(e) => handleCardNumber(e.target.value)}
                        />
                        <span className="field-hint">
                          Demo tip: any valid card succeeds · 4000 0000 0000 0002 simulates a declined card.
                        </span>
                      </div>
                      <div>
                        <label className="field-label" htmlFor="cardName">Name on card</label>
                        <input
                          id="cardName"
                          className="input"
                          placeholder="e.g. Rahul Sharma"
                          value={card.name}
                          onChange={(e) => setCard((c) => ({ ...c, name: e.target.value }))}
                        />
                      </div>
                      <div className="card-row">
                        <div>
                          <label className="field-label" htmlFor="cardExpiry">Expiry (MM/YY)</label>
                          <input
                            id="cardExpiry"
                            className="input"
                            inputMode="numeric"
                            placeholder="MM/YY"
                            value={card.expiry}
                            onChange={(e) => handleExpiry(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="field-label" htmlFor="cardCvv">CVV</label>
                          <input
                            id="cardCvv"
                            className="input"
                            type="password"
                            inputMode="numeric"
                            placeholder="•••"
                            value={card.cvv}
                            onChange={(e) => handleCvv(e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {isUpi && (
                    <div className="pay-fields">
                      <div>
                        <label className="field-label">Pay using your favourite UPI app</label>
                        <div className="upi-apps">
                          {upiApps.map((app) => (
                            <button
                              key={app.id}
                              type="button"
                              className={`upi-app${upiApp?.id === app.id ? ' selected' : ''}`}
                              onClick={() => selectUpiApp(app)}
                            >
                              <span className="upi-app-icon" style={{ background: app.color }}>
                                {app.letter}
                              </span>
                              {app.name}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="field-label" htmlFor="upiId">UPI ID</label>
                        <input
                          id="upiId"
                          className="input"
                          placeholder="name@okbank — or pick an app above"
                          value={upiId}
                          onChange={(e) => { setUpiId(e.target.value); setUpiApp(null); }}
                        />
                        <span className="field-hint">
                          A collect request will be sent to this ID — approve it in the next window.
                          Demo: any PIN works · <b>0000</b> simulates a wrong PIN · <b>fail@upi</b> auto-rejects.
                        </span>
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'net_banking' && (
                    <div className="pay-fields">
                      <div>
                        <label className="field-label" htmlFor="bank">Select your bank</label>
                        <select
                          id="bank"
                          className="input"
                          value={bank}
                          onChange={(e) => setBank(e.target.value)}
                        >
                          <option value="">Choose a bank</option>
                          {banks.map((b) => (
                            <option key={b} value={b}>{b}</option>
                          ))}
                        </select>
                        <span className="field-hint">
                          You will be redirected to your bank's secure page to authorise the payment.
                        </span>
                      </div>
                    </div>
                  )}

                  {isCod && (
                    <div className="alert-info" style={{ marginBottom: 0 }}>
                      <InfoIcon size={16} />
                      <span>
                        <strong>Cash on Delivery</strong> — keep {formatPrice(orderTotal)}{' '}
                        ready and pay in cash (or scan a UPI QR) when your order arrives
                        at your doorstep.
                      </span>
                    </div>
                  )}

                  {/* Amount summary */}
                  <div className="pay-summary-line">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, color: 'var(--muted)' }}>
                      <LockIcon size={14} /> Amount payable
                    </span>
                    <b style={{ fontSize: 17 }}>{formatPrice(orderTotal)}</b>
                  </div>

                  {/* Pay / Place order */}
                  <div style={{ display: 'flex', gap: 12, marginTop: 18, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn-accent btn-lg"
                      style={{ flex: 1 }}
                      disabled={loading}
                      onClick={isCod ? handlePlaceCod : handlePayNow}
                    >
                      <LockIcon size={16} />
                      {loading
                        ? 'Placing order…'
                        : isCod
                        ? `Place Order · ${formatPrice(orderTotal)}`
                        : `Pay ${formatPrice(orderTotal)} Securely`}
                    </button>
                    <button
                      type="button"
                      className="btn-outline btn-lg"
                      disabled={loading}
                      onClick={() => { setStep('details'); setErrors(''); }}
                    >
                      <ArrowLeftIcon size={16} /> Change Method
                    </button>
                  </div>

                  <p className="field-hint" style={{ marginTop: 14, textAlign: 'center' }}>
                    This is a demo store — no real money is charged.
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Order summary */}
          <aside className="card-panel summary-panel">
            <h2 className="summary-title">Order Summary</h2>

            {items.map((item) => (
              <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0' }}>
                <ProductMedia product={item} variant="thumb" />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>Qty: {item.qty}</div>
                </div>
                <b style={{ fontSize: 13.5 }}>{formatPrice(item.price * item.qty)}</b>
              </div>
            ))}

            <div className="summary-row" style={{ marginTop: 10 }}>
              <span>Items ({orderQty})</span>
              <span>{formatPrice(orderTotal)}</span>
            </div>
            <div className="summary-row">
              <span>Delivery</span>
              <span className="free"><CheckIcon size={13} /> Free</span>
            </div>

            <div className="summary-total">
              <span>Total Payable</span>
              <span>{formatPrice(orderTotal)}</span>
            </div>
          </aside>
        </div>
      </div>

      {/* ---------- Payment gateway modal ---------- */}
      {gateway && (
        <div className="gateway-overlay" role="dialog" aria-modal="true" aria-label="Payment window">
          <div className="gateway-card">
            <div className="gw-brand">
              <span className="logo-mark" style={{ width: 30, height: 30 }}>
                <LockIcon size={15} />
              </span>
              ShoppingHub Pay
            </div>
            <p className="gw-secure"><LockIcon size={11} /> 256-bit secure checkout</p>

            <div className="gw-amount">{formatPrice(orderTotal)}</div>
            <p className="gw-instrument">{gateway.instrument}</p>

            {(gateway.phase === 'auth' || gateway.phase === 'processing') && (
              <div className="gw-status">
                <div className="gw-spinner" />
                <p className="gw-status-text">
                  {gateway.phase === 'auth'
                    ? isUpi
                      ? 'Sending collect request to your UPI app…'
                      : 'Authenticating with your bank…'
                    : gateway.processingText || 'Processing payment… do not close this window'}
                </p>
              </div>
            )}

            {/* Simulated UPI app approval screen */}
            {gateway.phase === 'upi-approve' && (
              <div className="upi-approve">
                <p className="upi-approve-head">
                  {upiApp ? upiApp.name : 'UPI App'} · collect request received
                </p>
                <div className="upi-approve-amount">{formatPrice(orderTotal)}</div>
                <p className="upi-approve-to">
                  Paying <b>ShoppingHub</b> via <b>{upiId.trim()}</b>
                </p>
                <p style={{ fontSize: 12, color: 'var(--muted)' }}>
                  Enter your UPI PIN to approve this payment
                </p>

                <div className="pin-dots" aria-label="UPI PIN">
                  {[0, 1, 2, 3].map((i) => (
                    <span key={i} className={`pin-dot${i < gateway.pin.length ? ' filled' : ''}`} />
                  ))}
                </div>

                <div className="upi-keypad">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                    <button key={d} type="button" className="upi-key" onClick={() => pressDigit(d)}>
                      {d}
                    </button>
                  ))}
                  <span className="upi-key muted" />
                  <button type="button" className="upi-key" onClick={() => pressDigit('0')}>0</button>
                  <button type="button" className="upi-key" onClick={pressBackspace} aria-label="Delete digit">
                    ⌫
                  </button>
                </div>

                <div className="upi-approve-actions">
                  <button
                    type="button"
                    className="btn-brand"
                    disabled={gateway.pin.length !== 4}
                    onClick={handleUpiApprove}
                  >
                    <CheckIcon size={15} /> Approve &amp; Pay
                  </button>
                  <button
                    type="button"
                    className="btn-danger-outline"
                    onClick={handleUpiDecline}
                  >
                    <XIcon size={14} /> Decline
                  </button>
                </div>

                <p className="gw-redirect" style={{ marginTop: 10 }}>
                  Demo: any 4-digit PIN approves · <b>0000</b> simulates a wrong PIN
                </p>
              </div>
            )}

            {gateway.phase === 'success' && (
              <>
                <div className="gw-result-icon success"><CheckCircleIcon size={30} /></div>
                <h3 className="gw-result-title">Payment Successful</h3>
                <span className="gw-txn">Transaction ID: {gateway.txnId}</span>
                <p className="gw-redirect">Confirming your order…</p>
              </>
            )}

            {gateway.phase === 'failed' && (
              <>
                <div className="gw-result-icon fail"><XIcon size={26} /></div>
                <h3 className="gw-result-title">Payment Failed</h3>
                <p className="gw-reason">{gateway.reason}</p>
                <div className="gw-actions">
                  <button
                    type="button"
                    className="btn-brand"
                    onClick={() => setGateway(null)}
                  >
                    Try Again
                  </button>
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => { setGateway(null); setStep('details'); }}
                  >
                    Change Method
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

export default Checkout;
