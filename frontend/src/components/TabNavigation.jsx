import React from "react";

export default function HeroShowcase({ darkMode }) {
  const textColor = darkMode ? "#f1f5f9" : "#1e293b";

  const sections = [
    {
      title: "Music that matches your mood",
      subtitle: "Your emotion becomes sound — curated playlists powered by AI.",
      image:
        "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=1600",
    },
    {
      title: "Movies that reflect your feelings",
      subtitle: "AI recommends films that resonate with the emotion you express.",
      image:
        "https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?q=80&w=1600",
    },
    {
      title: "Places that suit your vibe",
      subtitle: "Discover locations near you that align with your emotional energy.",
      image:
        "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1600",
    },
  ];

  return (
    <div
      style={{
        width: "100%",
        padding: "3rem 0 4rem",
        display: "flex",
        flexDirection: "column",
        gap: "3rem",
      }}
    >
      {/* MAIN TITLE */}
      <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
        <h1
          style={{
            fontSize: "3rem",
            fontWeight: 900,
            background: darkMode
              ? "linear-gradient(90deg, #c084fc, #a855f7)"
              : "linear-gradient(90deg, #6d28d9, #8b5cf6)",
            WebkitBackgroundClip: "text",
            color: "transparent",
            marginBottom: "0.5rem",
          }}
        >
          Emotion. Music. Movies. Places.
        </h1>

        <p
          style={{
            fontSize: "1.2rem",
            color: textColor,
            opacity: 0.85,
          }}
        >
          Everything you feel — beautifully connected through AI.
        </p>
      </div>

      {/* CINEMATIC SECTIONS */}
      {sections.map((sec, idx) => (
        <div
          key={idx}
          style={{
            height: "280px",
            borderRadius: "22px",
            overflow: "hidden",
            position: "relative",
            boxShadow: darkMode
              ? "0 0 40px rgba(168,85,247,0.3)"
              : "0 0 30px rgba(99,102,241,0.25)",
          }}
        >
          {/* Background Image */}
          <img
            src={sec.image}
            alt="section"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: darkMode ? "brightness(0.55)" : "brightness(0.75)",
            }}
          />

          {/* Overlay Text */}
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              textAlign: "center",
            }}
          >
            <h2
              style={{
                color: "white",
                fontSize: "2rem",
                fontWeight: 800,
                textShadow: "0 4px 20px rgba(0,0,0,0.6)",
                marginBottom: "0.5rem",
              }}
            >
              {sec.title}
            </h2>
            <p
              style={{
                color: "white",
                opacity: 0.85,
                fontSize: "1rem",
                maxWidth: "600px",
                textShadow: "0 2px 14px rgba(0,0,0,0.5)",
              }}
            >
              {sec.subtitle}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
