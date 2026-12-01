import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useCatalog } from "./CatalogContext";
import { ArrowRightIcon } from "./Icons";

const formatPrice = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

/* Each promo card features one specific product — resolved from the catalog,
   so the advertised price always matches the product page. */
const itemDefs = [
  { icon: "👗", tag: "Women's Fashion", productId: 57, bg: "#fdf3f7", color: "#be185d" },
  { icon: "👔", tag: "Men's Fashion", productId: 53, bg: "#f0f5fd", color: "#1d4ed8" },
  { icon: "📱", tag: "Smartphones", productId: 5, bg: "#fff8ef", color: "#d97706" },
  { icon: "🏠", tag: "Home & Kitchen", productId: 12, bg: "#f0fdf4", color: "#15803d" },
  { icon: "🧒", tag: "Kids Fashion", productId: 19, bg: "#fffbea", color: "#b45309" },
];

export default function VerticalTicker() {
  const navigate = useNavigate();
  const { products } = useCatalog();
  const [current, setCurrent] = useState(0);

  const items = useMemo(
    () =>
      itemDefs
        .map((def) => {
          const product = products.find((p) => p.id === def.productId);
          return product ? { ...def, product } : null;
        })
        .filter(Boolean),
    [products]
  );

  useEffect(() => {
    if (items.length === 0) return undefined;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % items.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [items.length]);

  const item = items.length > 0 ? items[current % items.length] : null;

  const openProduct = () => {
    if (item) navigate(`/product/${item.product.id}`);
  };

  if (!item) return null;

  return (
    <div className="ticker-card" style={{ backgroundColor: item.bg, cursor: "pointer" }} onClick={openProduct}>
      <div key={current} className="ticker-fade" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <div className="ticker-art" style={{ fontSize: 34 }} aria-hidden="true">{item.icon}</div>
        <div className="ticker-tag" style={{ color: item.color }}>{item.tag}</div>
        <div className="ticker-title">{item.product.title}</div>
        <div className="ticker-desc" style={{ color: item.color }}>
          Now {formatPrice(item.product.price)} · {item.product.discount}% OFF
        </div>
        <button
          type="button"
          className="btn-brand btn-sm"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/product/${item.product.id}`);
          }}
        >
          Shop Now <ArrowRightIcon size={13} />
        </button>
      </div>
    </div>
  );
}
