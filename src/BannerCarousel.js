import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useCatalog } from "./CatalogContext";
import { ArrowRightIcon } from "./Icons";

const formatPrice = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

/* Each banner promotes one specific product — resolved from the catalog,
   so the advertised price always matches the product page. */
const slideDefs = [
  {
    tag: "Summer Sale",
    title: "Summer Fashion Collection",
    subtitle: "Breathable handloom cotton kurta — light, airy and festive-ready.",
    emoji: "👗",
    bg: "linear-gradient(125deg, #0f3d33 0%, #12855f 55%, #1fb585 100%)",
    productId: 54,
  },
  {
    tag: "Electronics",
    title: "Wireless Audio Fest",
    subtitle: "boAt earbuds with active noise cancellation and 6hr playtime.",
    emoji: "🎧",
    bg: "linear-gradient(125deg, #16266b 0%, #1d4ed8 55%, #3b82f6 100%)",
    productId: 28,
  },
  {
    tag: "Smartphones",
    title: "Mega Mobile Sale",
    subtitle: "Samsung Galaxy M14 with 6000mAh battery and 50MP camera.",
    emoji: "📱",
    bg: "linear-gradient(125deg, #6e1f0e 0%, #b8390c 55%, #ee7a2b 100%)",
    productId: 18,
  },
];

export default function BannerCarousel() {
  const navigate = useNavigate();
  const { products } = useCatalog();
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  const slides = useMemo(
    () =>
      slideDefs
        .map((def) => {
          const product = products.find((p) => p.id === def.productId);
          return product ? { ...def, product } : null;
        })
        .filter(Boolean),
    [products]
  );

  useEffect(() => {
    if (paused || slides.length === 0) return undefined;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [paused, slides.length]);

  const slide = slides.length > 0 ? slides[current % slides.length] : null;

  const openProduct = () => {
    if (slide && slide.product) navigate(`/product/${slide.product.id}`);
  };

  const nextSlide = (e) => {
    e.stopPropagation();
    setCurrent((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = (e) => {
    e.stopPropagation();
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goToSlide = (e, index) => {
    e.stopPropagation();
    setCurrent(index);
  };

  if (!slide) return null;

  return (
    <div
      className="banner"
      style={{
        background: `radial-gradient(circle at 82% 18%, rgba(255,255,255,0.16), transparent 45%), ${slide.bg}`,
        cursor: "pointer",
      }}
      onClick={openProduct}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label={`Ad: ${slide.title}`}
    >
      <div style={{ maxWidth: "62%" }}>
        <span className="banner-eyebrow">{slide.tag}</span>
        <h2>{slide.title}</h2>
        <p className="banner-sub">{slide.subtitle}</p>
        <div>
          <span className="banner-price" style={{ marginBottom: 18 }}>
            Now {formatPrice(slide.product.price)}{" "}
            <s style={{ opacity: 0.75, fontWeight: 500, fontSize: 12 }}>
              {formatPrice(slide.product.originalPrice)}
            </s>
          </span>
        </div>
        <button type="button" className="banner-cta">
          Shop Now <ArrowRightIcon size={16} />
        </button>
      </div>

      <div className="banner-art" aria-hidden="true">{slide.emoji}</div>

      <button
        type="button"
        className="banner-nav banner-nav--prev"
        onClick={prevSlide}
        aria-label="Previous slide"
      >
        ‹
      </button>
      <button
        type="button"
        className="banner-nav banner-nav--next"
        onClick={nextSlide}
        aria-label="Next slide"
      >
        ›
      </button>

      <div className="banner-dots" style={{ position: "absolute", bottom: 14, left: 0, right: 0 }}>
        {slides.map((s, index) => (
          <button
            key={s.tag}
            type="button"
            className={current === index ? "active" : ""}
            onClick={(e) => goToSlide(e, index)}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
