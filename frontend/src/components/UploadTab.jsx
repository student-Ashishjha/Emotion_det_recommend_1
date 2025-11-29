import React, { useState, useEffect } from "react";

export default function UploadTab({ darkMode, setActiveTab }) {
  const images = [
    "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1900&q=80",
    "https://images.unsplash.com/photo-1497032205916-ac775f0649ae?auto=format&fit=crop&w=1900&q=80",
    "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=1900&q=80",
    "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1900&q=80",
    "https://images.unsplash.com/photo-1482192596544-9eb780fc7f66?auto=format&fit=crop&w=1900&q=80",
  ];

  const [index, setIndex] = useState(0);
  const [fade, setFade] = useState(true);
  const [textIndex, setTextIndex] = useState(0);
  const phrases = [
    "Reading Emotions...",
    "Understanding Your Feelings...",
    "Crafting Mood-Based Experiences...",
    "Matching Your Vibe...",
    "AI Powered Emotion Intelligence",
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setIndex((prev) => (prev + 1) % images.length);
        setFade(true);
      }, 600);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // text typing animation
  useEffect(() => {
    const timer = setInterval(() => {
      setTextIndex((t) => (t + 1) % phrases.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div
      style={{
        minHeight: "85vh",
        width: "100%",
        position: "relative",
        overflow: "hidden",
        background: darkMode ? "#0b0b11" : "#f2f2f5",
        borderRadius: "20px",
      }}
    >
      {/* Background slideshow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `url(${images[index]})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          transition: "opacity 1.2s ease",
          opacity: fade ? 0.8 : 0,
          filter: darkMode ? "brightness(0.5)" : "brightness(0.75)",
        }}
      ></div>

      {/* Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle, rgba(0,0,0,0.1), rgba(0,0,0,0.85))",
        }}
      ></div>

      {/* Content */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          padding: "2rem",
          textAlign: "center",
        }}
      >
        {/* Main Title */}
        <h1
          style={{
            fontSize: "3rem",
            fontWeight: 900,
            background: "linear-gradient(90deg,#a78bfa,#d8b4fe,#c084fc)",
            WebkitBackgroundClip: "text",
            color: "transparent",
            marginBottom: "1rem",
            letterSpacing: "3px",
            textShadow: "0 0 40px rgba(170,140,255,0.45)",
          }}
        >
          Emotion Intelligence System
        </h1>

        {/* typing/sliding animated text */}
        <p
          style={{
            color: "#e5e7eb",
            fontSize: "1.4rem",
            height: "2rem",
            marginBottom: "2rem",
            transition: "opacity 0.6s ease",
            opacity: 1,
            textShadow: "0 0 15px rgba(0,0,0,0.7)",
          }}
        >
          {phrases[textIndex]}
        </p>

        {/* Start Button */}
        <button
          onClick={() => setActiveTab("realtime")}
          style={{
            padding: "1rem 2.5rem",
            fontSize: "1.3rem",
            fontWeight: 700,
            borderRadius: "1rem",
            border: "none",
            background: "linear-gradient(90deg,#8b5cf6,#a78bfa,#c084fc)",
            boxShadow: "0 0 22px rgba(139,92,246,0.5)",
            color: "#fff",
            cursor: "pointer",
            transition: "0.3s",
          }}
        >
          Start Detecting →
        </button>
      </div>
    </div>
  );
}
