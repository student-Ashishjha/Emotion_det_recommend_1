import React, { useState, useEffect } from "react";
import { Menu, X } from "lucide-react"; // hamburger icons

export default function ManoVrittiHeader() {
  const [current, setCurrent] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  // Images
  const slides = [
    "https://images.unsplash.com/photo-1497032628192-86f99bcd76bc?auto=format&fit=crop&w=1800&q=80",
    "https://images.unsplash.com/photo-1521336575822-6da63fb45455?auto=format&fit=crop&w=1800&q=80",
    "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1800&q=80",
    "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1800&q=80",
    "https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1800&q=80",
    "https://images.unsplash.com/photo-1496307042754-b4aa456c4a2d?auto=format&fit=crop&w=1800&q=80",
    "https://images.unsplash.com/photo-1482192505345-5655af888cc4?auto=format&fit=crop&w=1800&q=80",
  ];

  // Preload images to avoid white flash
  useEffect(() => {
    slides.forEach(src => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  // Cinematic blur-scale transition
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent(prev => (prev + 1) % slides.length);
    }, 4200);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ height: "520px", position: "relative", overflow: "hidden" }}>

      {/* BACKGROUND SLIDES */}
      {slides.map((src, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `url(${src})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            transition: "opacity 1.6s ease, transform 1.6s ease, filter 1.6s ease",
            opacity: current === i ? 1 : 0,
            transform: current === i ? "scale(1)" : "scale(1.15)",
            filter: current === i ? "blur(0px)" : "blur(8px)",
          }}
        />
      ))}

      {/* TEXT VISIBILITY OVERLAY */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.35), transparent 40%)",
          zIndex: 1,
        }}
      />

      {/* NAVBAR */}
      <div
        style={{
          position: "absolute",
          top: "25px",
          left: "35px",
          right: "35px",
          zIndex: 20,
          display: "flex",
          justifyContent: "space-between",
          color: "white",
          alignItems: "center",
        }}
      >
        {/* BRAND */}
        <div
          style={{
            fontSize: "1.8rem",
            fontWeight: "800",
            textShadow: "0 4px 14px rgba(0,0,0,0.5)"
          }}
        >
          ManoVritti
        </div>

        {/* HAMBURGER */}
        <div
          onClick={() => setMenuOpen(true)}
          style={{
            cursor: "pointer",
            padding: "10px",
            
          }}
        >
          <Menu size={28} color="white" />
        </div>
      </div>

      {/* MENU PANEL */}
      {menuOpen && (
        <div
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            height: "100%",
            width: "260px",
            background: "rgba(15,15,15,0.65)",
            backdropFilter: "blur(16px)",
            padding: "25px",
            zIndex: 50,
            animation: "slideInMenu 0.35s ease forwards",
            borderLeft: "1px solid rgba(255,255,255,0.2)"
          }}
        >
          {/* CLOSE BUTTON */}
          <div
            onClick={() => setMenuOpen(false)}
            style={{
              display: "flex",
              justifyContent: "flex-end",
              cursor: "pointer"
            }}
          >
            <X size={28} color="white" />
          </div>

          {/* MENU ITEMS */}
          <div
            style={{
              marginTop: "40px",
              display: "flex",
              flexDirection: "column",
              gap: "18px",
              color: "white",
              fontSize: "1.2rem",
              fontWeight: "500"
            }}
          >
            {["Home", "Features", "FAQ", "Contact"].map((item, i) => (
              <div
                key={i}
                style={{
                  cursor: "pointer",
                  padding: "10px 0",
                  borderBottom: "1px solid rgba(255,255,255,0.15)"
                }}
              >
                {item}
              </div>
            ))}

            {/* LOGOUT */}
            <div
              style={{
                marginTop: "20px",
                padding: "12px 0",
                borderRadius: "10px",
                background: "rgba(255,255,255,0.2)",
                textAlign: "center",
                cursor: "pointer",
                border: "1px solid rgba(255,255,255,0.3)"
              }}
            >
              Logout
            </div>
          </div>
        </div>
      )}

      {/* MENU SLIDE ANIMATION */}
      <style>{`
        @keyframes slideInMenu {
          from {
            transform: translateX(100%);
          }
          to {
            transform: translateX(0);
          }
        }
      `}</style>

      {/* CENTER TEXT */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: "110px",
          transform: "translateX(-50%)",
          textAlign: "center",
          color: "white",
          zIndex: 12,
          textShadow: "0 4px 14px rgba(0,0,0,0.45)",
        }}
      >
        <div
          style={{
            letterSpacing: "0.22em",
            fontSize: "0.9rem",
            marginBottom: "12px",
          }}
        >
          EMOTION • MUSIC • MOVIES • PLACES
        </div>

        <h1
          style={{
            fontSize: "4.6rem",
            fontWeight: 900,
            margin: 0,
          }}
        >
          ManoVritti
        </h1>

        <p style={{ marginTop: "10px", fontSize: "1.22rem" }}>
          Detect Emotions. Recommend Experiences.
        </p>
      </div>
    </div>
  );
}
