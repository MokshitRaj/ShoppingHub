import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const slides = [
  {
    tag: "Summer Sale",
    title: "Summer Fashion Collection",
    subtitle: "Cozy Feels, Cool Looks.",
    price: "Starting at ₹99",
    emoji: "👗",
    bg: "linear-gradient(135deg, #1a6b4a 0%, #2db87e 100%)",
    link: "/category/clothes",
  },
  {
    tag: "Electronics",
    title: "Wireless Earbuds",
    subtitle: "Pure Sound, Zero Wires.",
    price: "From ₹799",
    emoji: "🎧",
    bg: "linear-gradient(135deg, #1a3a8b 0%, #3a7bd5 100%)",
    link: "/category/electronics",
  },
  {
    tag: "Smartphones",
    title: "Mega Mobile Sale",
    subtitle: "Up to 40% OFF",
    price: "From ₹4,999",
    emoji: "📱",
    bg: "linear-gradient(135deg, #7b1a1a 0%, #d44444 100%)",
    link: "/category/smartphone",
  },
];

export default function BannerCarousel() {
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const slide = slides[current];

  const nextSlide = () => {
    setCurrent((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  };

  return (
    <div style={{ width: "100%", fontFamily: "sans-serif" }}>
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "300px",
          borderRadius: "20px",
          overflow: "hidden",
          background: slide.bg,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 40px",
          color: "#fff",
          transition: "0.5s",
        }}
      >
        {/* LEFT CONTENT */}
        <div style={{ cursor: 'pointer' }} onClick={() => navigate(slide.link)}>
          <div
            style={{
              fontSize: "12px",
              fontWeight: "200",
              opacity: 0.8,
              marginBottom: "8px",
            }}
          >
            {slide.tag}
          </div>

          <h1 style={{ fontSize: "30px", margin: "0 0 10px" }}>
            {slide.title}
          </h1>

          <p style={{ opacity: 0.8, marginBottom: "15px" }}>
            {slide.subtitle}
          </p>

          <div
            style={{
              display: "inline-block",
              padding: "8px 20px",
              background: "rgba(0,0,0,0.2)",
              borderRadius: "20px",
              fontWeight: "bold",
            }}
          >
            {slide.price}
          </div>

          {/* SHOP NOW BUTTON */}
          <div
            style={{
              marginTop: '15px',
              display: 'block',
              padding: '10px 24px',
              backgroundColor: '#fff',
              color: '#333',
              borderRadius: '20px',
              fontWeight: 'bold',
              cursor: 'pointer',
              width: 'fit-content',
            }}
          >
            Shop Now →
          </div>
        </div>

        {/* RIGHT EMOJI */}
        <div style={{ fontSize: "90px" }}>
          {slide.emoji}
        </div>

        {/* PREV BUTTON */}
        <button onClick={prevSlide} style={buttonStyle("left")}>
          ‹
        </button>

        {/* NEXT BUTTON */}
        <button onClick={nextSlide} style={buttonStyle("right")}>
          ›
        </button>
      </div>

      {/* DOTS */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "8px",
          transform: "translateY(-50px)",
        }}
      >
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrent(index)}
            style={{
              width: current === index ? "20px" : "8px",
              height: "8px",
              border: "none",
              borderRadius: "20px",
              background: current === index ? "#333" : "#ccc",
              transition: "0.3s",
              cursor: "pointer",
            }}
          />
        ))}
      </div>
    </div>
  );
}

function buttonStyle(side) {
  return {
    position: "absolute",
    top: "50%",
    [side]: "10px",
    transform: "translateY(-50%)",
    width: "35px",
    height: "35px",
    borderRadius: "50%",
    border: "none",
    background: "rgba(255,255,255,0.25)",
    color: "#fff",
    fontSize: "22px",
    cursor: "pointer",
  };
}