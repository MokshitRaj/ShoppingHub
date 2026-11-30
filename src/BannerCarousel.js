import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRightIcon } from "./Icons";

const slides = [
  {
    tag: "Summer Sale",
    title: "Summer Fashion Collection",
    subtitle: "Cozy feels, cool looks — new drops every week.",
    price: "Starting at ₹99",
    emoji: "👗",
    bg: "linear-gradient(125deg, #0f3d33 0%, #12855f 55%, #1fb585 100%)",
    link: "/category/clothes",
  },
  {
    tag: "Electronics",
    title: "Wireless Audio Fest",
    subtitle: "Pure sound, zero wires. Top brands, lowest prices.",
    price: "From ₹799",
    emoji: "🎧",
    bg: "linear-gradient(125deg, #16266b 0%, #1d4ed8 55%, #3b82f6 100%)",
    link: "/category/electronics",
  },
  {
    tag: "Smartphones",
    title: "Mega Mobile Sale",
    subtitle: "Up to 40% OFF on best-selling smartphones.",
    price: "From ₹4,999",
    emoji: "📱",
    bg: "linear-gradient(125deg, #6e1f0e 0%, #b8390c 55%, #ee7a2b 100%)",
    link: "/category/smartphone",
  },
];

export default function BannerCarousel() {
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [paused]);

  const slide = slides[current];

  const nextSlide = () => setCurrent((prev) => (prev + 1) % slides.length);
  const prevSlide = () => setCurrent((prev) => (prev - 1 + slides.length) % slides.length);

  return (
    <div
      className="banner"
      style={{
        background: `radial-gradient(circle at 82% 18%, rgba(255,255,255,0.16), transparent 45%), ${slide.bg}`,
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div style={{ maxWidth: "62%" }}>
        <span className="banner-eyebrow">{slide.tag}</span>
        <h2>{slide.title}</h2>
        <p className="banner-sub">{slide.subtitle}</p>
        <div>
          <span className="banner-price" style={{ marginBottom: 18 }}>{slide.price}</span>
        </div>
        <button
          type="button"
          className="banner-cta"
          onClick={() => navigate(slide.link)}
        >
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
            onClick={() => setCurrent(index)}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
