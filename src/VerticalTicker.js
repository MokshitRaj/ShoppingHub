import { useState, useEffect } from "react";

const items = [
  {
    img: "👗",
    tag: "Women's Fashion",
    title: "Summer Dresses",
    desc: "Upto 70% OFF",
    bg: "#fff0f5",
    color: "#e75480",
  },
  {
    img: "👔",
    tag: "Men's Fashion",
    title: "Casual Shirts",
    desc: "Starting ₹299",
    bg: "#f0f4ff",
    color: "#3c81c5",
  },
  {
    img: "📱",
    tag: "Smartphones",
    title: "Mega Mobile Sale",
    desc: "Upto 40% OFF",
    bg: "#fff8f0",
    color: "#f0a500",
  },
  {
    img: "🏠",
    tag: "Home & Kitchen",
    title: "Best Home Deals",
    desc: "Starting ₹199",
    bg: "#f0fff4",
    color: "#28a745",
  },
  {
    img: "🧒",
    tag: "Kids Fashion",
    title: "Kids Collection",
    desc: "Starting ₹199",
    bg: "#fffbe0",
    color: "#f5a623",
  },
];

export default function VerticalTicker() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % items.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const item = items[current];

  return (
    <div style={{
      width: "200px",
      height: "400px",
      border: "1px solid #ddd",
      borderRadius: "10px",
      backgroundColor: item.bg,
      padding: "16px",
      textAlign: "center",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px",
      transition: "background-color 0.5s ease",
    }}>
      <img src={item.img} alt={item.title} style={{ width: "90px", height: "90px", objectFit: "contain" }} />
      <div style={{ fontSize: "11px", color: item.color, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>{item.tag}</div>
      <div style={{ fontWeight: "bold", fontSize: "15px" }}>{item.title}</div>
      <div style={{ color: item.color, fontWeight: "bold", fontSize: "14px" }}>{item.desc}</div>
      <button style={{ marginTop: "6px", padding: "6px 16px", border: "none", borderRadius: "20px", backgroundColor: item.color, color: "#fff", fontSize: "12px", cursor: "pointer", fontWeight: "bold" }}>
        Shop Now
      </button>
    </div>
  );
}