import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRightIcon } from "./Icons";

const items = [
  {
    Icon: "👗", tag: "Women's Fashion", title: "Summer Dresses", desc: "Up to 70% OFF",
    bg: "#fdf3f7", color: "#be185d", link: "/category/clothes",
  },
  {
    Icon: "👔", tag: "Men's Fashion", title: "Casual Shirts", desc: "Starting ₹299",
    bg: "#f0f5fd", color: "#1d4ed8", link: "/category/clothes",
  },
  {
    Icon: "📱", tag: "Smartphones", title: "Mega Mobile Sale", desc: "Up to 40% OFF",
    bg: "#fff8ef", color: "#d97706", link: "/category/smartphone",
  },
  {
    Icon: "🏠", tag: "Home & Kitchen", title: "Best Home Deals", desc: "Starting ₹199",
    bg: "#f0fdf4", color: "#15803d", link: "/category/kitchen",
  },
  {
    Icon: "🧒", tag: "Kids Fashion", title: "Kids Collection", desc: "Starting ₹199",
    bg: "#fffbea", color: "#b45309", link: "/category/clothes",
  },
];

export default function VerticalTicker() {
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % items.length);
    }, 3600);
    return () => clearInterval(timer);
  }, []);

  const item = items[current];

  return (
    <div className="ticker-card" style={{ backgroundColor: item.bg }}>
      <div key={current} className="ticker-fade" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <div className="ticker-art" style={{ fontSize: 34 }} aria-hidden="true">{item.Icon}</div>
        <div className="ticker-tag" style={{ color: item.color }}>{item.tag}</div>
        <div className="ticker-title">{item.title}</div>
        <div className="ticker-desc" style={{ color: item.color }}>{item.desc}</div>
        <button
          type="button"
          className="btn-brand btn-sm"
          onClick={() => navigate(item.link)}
        >
          Shop Now <ArrowRightIcon size={13} />
        </button>
      </div>
    </div>
  );
}
