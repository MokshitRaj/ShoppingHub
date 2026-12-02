import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCatalog } from './CatalogContext';
import { useCart } from './CartContext';
import { respond } from './assistant';
import ProductMedia from './ProductMedia';
import { CartIcon, ChatIcon, SendIcon, StarIcon, ArrowRightIcon } from './Icons';

const formatPrice = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

const INTRO =
  "Hi! I'm Hub AI 🤖 — your shopping buddy. Ask me anything:\n• \"phones under ₹20,000\"\n• \"best rated kitchen products\"\n• \"deals over 60% off\"\n• \"gift for mom under ₹1,500\"\n• \"compare iPhone and Samsung S23\"\n• then say \"add the 2nd one to cart\"";

const QUICK_CHIPS = [
  'Best rated products',
  'Phones under ₹20,000',
  'Deals over 60% off',
  'Build a basket under ₹2,000',
  'Gift for mom under ₹1,500',
  'Surprise me',
];

/* Render **bold** and ~~strike~~ inside bot messages */
function RichText({ text }) {
  const parts = text.split(/(\*\*[^*]+\*\*|~~[^~]+~~|\n)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part === '\n') return <br key={i} />;
        if (part.startsWith('**') && part.endsWith('**')) {
          return <b key={i}>{part.slice(2, -2)}</b>;
        }
        if (part.startsWith('~~') && part.endsWith('~~')) {
          return <s key={i} style={{ opacity: 0.6 }}>{part.slice(2, -2)}</s>;
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}

function ShoppingAssistant() {
  const navigate = useNavigate();
  const { products } = useCatalog();
  const { addToCart } = useCart();

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{ from: 'bot', text: INTRO }]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [lastItems, setLastItems] = useState([]);
  const bodyRef = useRef(null);

  // Keep the latest message in view
  useEffect(() => {
    const el = bodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing, open]);

  const send = (raw) => {
    const msg = String(raw || '').trim();
    if (!msg || typing) return;

    setMessages((m) => [...m, { from: 'user', text: msg }]);
    setInput('');
    setTyping(true);

    // A tiny delay makes the assistant feel alive
    setTimeout(() => {
      const res = respond(msg, products, { lastItems });
      setTyping(false);

      if (res.addToCart) addToCart(res.addToCart);
      if (res.items) setLastItems(res.items);

      setMessages((m) => [
        ...m,
        {
          from: 'bot',
          text: res.text,
          items: res.items,
          compare: res.compare,
          route: res.route,
          searchRoute: res.searchRoute,
        },
      ]);

      if (res.route) {
        setTimeout(() => {
          setOpen(false);
          navigate(res.route);
        }, 800);
      }
    }, 650);
  };

  const openProduct = (p) => {
    setOpen(false);
    navigate(`/product/${p.id}`);
  };

  return (
    <>
      {/* Floating launcher */}
      <button
        type="button"
        className="assistant-fab"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close Hub AI assistant' : 'Open Hub AI assistant'}
      >
        {open ? <span style={{ fontSize: 20, fontWeight: 700, lineHeight: 1 }}>✕</span> : <ChatIcon size={22} />}
        <span className="fab-dot" />
        {!open && <span className="assistant-fab-label">Ask Hub AI ✨</span>}
      </button>

      {/* Chat panel */}
      {open && (
        <div className="assistant-panel" role="dialog" aria-label="Hub AI chat">
          <div className="chat-head">
            <span className="logo-mark" style={{ width: 30, height: 30 }}>
              <CartIcon size={16} />
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <b>Hub AI</b>
              <span className="chat-head-sub">
                <span className="online-dot" /> online — knows all 102 products
              </span>
            </div>
            <button
              type="button"
              className="btn-ghost"
              style={{ color: '#9fb0c6', padding: 4 }}
              onClick={() => setMessages([{ from: 'bot', text: INTRO }])}
              aria-label="Clear chat"
            >
              Clear
            </button>
          </div>

          <div className="chat-body" ref={bodyRef}>
            {messages.map((m, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                <div className={`chat-msg chat-msg--${m.from}`}>
                  <RichText text={m.text} />
                </div>

                {/* product results */}
                {m.items && m.items.length > 0 && (
                  <div className="chat-results">
                    {m.items.map((p, j) => (
                      <div key={p.id} className="chat-item">
                        <span
                          className="chat-item-rank"
                          aria-hidden="true"
                        >
                          {j + 1}
                        </span>
                        <div
                          style={{ cursor: 'pointer', lineHeight: 0 }}
                          onClick={() => openProduct(p)}
                          role="button"
                          aria-label={`View ${p.title}`}
                        >
                          <ProductMedia product={p} variant="thumb" />
                        </div>
                        <div className="chat-item__info">
                          <b className="chat-item__title" onClick={() => openProduct(p)} role="button">
                            {p.title}
                          </b>
                          <span className="chat-item__meta">
                            {formatPrice(p.price)} · {p.discount}% off · {p.rating}
                            <StarIcon size={10} />
                          </span>
                        </div>
                        <button
                          type="button"
                          className="btn-brand btn-sm"
                          onClick={() => addToCart(p)}
                        >
                          <CartIcon size={12} /> Add
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* comparison table */}
                {m.compare && (
                  <table className="chat-compare">
                    <thead>
                      <tr>
                        <th />
                        <th>{m.compare.a.title}</th>
                        <th>{m.compare.b.title}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {m.compare.rows.map(([label, av, bv]) => (
                        <tr key={label}>
                          <td className="chat-compare__label">{label}</td>
                          <td>{av}</td>
                          <td>{bv}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {/* links */}
                {(m.route || m.searchRoute) && (
                  <div style={{ marginTop: 8, display: 'flex', gap: 10 }}>
                    {m.route && (
                      <button type="button" className="chat-link" onClick={() => { setOpen(false); navigate(m.route); }}>
                        Open page →
                      </button>
                    )}
                    {m.searchRoute && (
                      <button
                        type="button"
                        className="chat-link"
                        onClick={() => { setOpen(false); navigate(m.searchRoute); }}
                      >
                        See all results <ArrowRightIcon size={11} />
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}

            {typing && (
              <div className="typing" aria-label="Hub AI is typing">
                <span /><span /><span />
              </div>
            )}
          </div>

          {/* quick suggestions */}
          <div className="chat-chips">
            {QUICK_CHIPS.map((chip) => (
              <button key={chip} type="button" className="chat-chip" onClick={() => send(chip)}>
                {chip}
              </button>
            ))}
          </div>

          {/* input */}
          <form
            className="chat-input"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <input
              className="input"
              placeholder="Ask me anything…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              aria-label="Message Hub AI"
            />
            <button type="submit" className="chat-send" aria-label="Send">
              <SendIcon size={16} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}

export default ShoppingAssistant;
