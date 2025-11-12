import React, { useState, useEffect } from "react";
import { Upload, Camera, History, Sparkles } from "lucide-react";

export default function TabNavigation({ activeTab = "upload", setActiveTab = () => {}, darkMode = false }) {
  const [hoveredTab, setHoveredTab] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [ripples, setRipples] = useState([]);

  const tabs = [
    { 
      id: "upload", 
      label: "Upload & Analyze", 
      icon: Upload, 
      gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      accent: "#8A2BE2",
      shadowColor: "rgba(102, 126, 234, 0.5)"
    },
    { 
      id: "realtime", 
      label: "Real-time Detection", 
      icon: Camera, 
      gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
      accent: "#1E90FF",
      shadowColor: "rgba(79, 172, 254, 0.5)"
    },
    { 
      id: "history", 
      label: "Analysis History", 
      icon: History, 
      gradient: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
      accent: "#32CD32",
      shadowColor: "rgba(67, 233, 123, 0.5)"
    }
  ];

  const createRipple = (e, tabId) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    
    const newRipple = {
      id: Date.now(),
      x,
      y,
      size,
      tabId
    };
    
    setRipples(prev => [...prev, newRipple]);
    setTimeout(() => {
      setRipples(prev => prev.filter(ripple => ripple.id !== newRipple.id));
    }, 600);
  };

  const handleTabClick = (tabId, e) => {
    createRipple(e, tabId);
    setActiveTab(tabId);
  };

  const getTabStyle = (tab) => {
    const isActive = activeTab === tab.id;
    const isHovered = hoveredTab === tab.id;

    return {
      position: "relative",
      display: "flex",
      alignItems: "center",
      gap: "12px",
      padding: "18px 28px",
      margin: "0 6px",
      background: isActive 
        ? tab.gradient
        : darkMode
        ? isHovered 
          ? "rgba(255, 255, 255, 0.08)"
          : "rgba(255, 255, 255, 0.04)"
        : isHovered
        ? "rgba(255, 255, 255, 0.95)"
        : "rgba(255, 255, 255, 0.85)",
      color: isActive 
        ? "#ffffff" 
        : darkMode 
        ? "#e2e8f0" 
        : "#2D3748",
      borderRadius: "16px",
      border: isActive 
        ? "none"
        : darkMode
        ? "1px solid rgba(255, 255, 255, 0.12)"
        : "1px solid rgba(0, 0, 0, 0.08)",
      cursor: "pointer",
      fontSize: "1rem",
      fontWeight: isActive ? "700" : "600",
      transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
      transform: isActive 
        ? "translateY(-6px) scale(1.05)" 
        : isHovered 
        ? "translateY(-3px) scale(1.03)" 
        : "translateY(0) scale(1)",
      boxShadow: isActive
        ? `0 24px 48px ${tab.shadowColor}, 0 12px 24px rgba(0, 0, 0, 0.12)`
        : isHovered
        ? darkMode
          ? "0 16px 32px rgba(0, 0, 0, 0.25)"
          : "0 12px 24px rgba(0, 0, 0, 0.1)"
        : "0 6px 12px rgba(0, 0, 0, 0.07)",
      backdropFilter: "blur(24px)",
      overflow: "hidden",
      outline: "none",
      userSelect: "none",
      zIndex: isActive ? 10 : 1
    };
  };

  const getIconStyle = (tab) => {
    const isActive = activeTab === tab.id;
    const isHovered = hoveredTab === tab.id;

    return {
      transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
      transform: isActive 
        ? "rotate(360deg) scale(1.2)" 
        : isHovered 
        ? "scale(1.15)" 
        : "scale(1)",
      filter: isActive 
        ? "drop-shadow(0 2px 6px rgba(0, 0, 0, 0.4))" 
        : "none"
    };
  };

  const containerStyle = {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: "0px",
    margin: "2rem 0 3rem 0",
    padding: "24px",
    position: "relative",
    background: darkMode 
      ? "linear-gradient(to bottom, rgba(26, 32, 44, 0.7), rgba(26, 32, 44, 0.4))"
      : "linear-gradient(to bottom, rgba(255, 255, 255, 0.7), rgba(255, 255, 255, 0.4))",
    borderRadius: "24px",
    border: darkMode 
      ? "1px solid rgba(255, 255, 255, 0.1)"
      : "1px solid rgba(0, 0, 0, 0.05)",
    boxShadow: darkMode 
      ? "0 20px 40px rgba(0, 0, 0, 0.2)"
      : "0 20px 40px rgba(0, 0, 0, 0.05)",
    maxWidth: "fit-content",
    marginLeft: "auto",
    marginRight: "auto"
  };

  const backgroundStyle = {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: `radial-gradient(600px circle at ${mousePos.x}px ${mousePos.y}px, 
      ${darkMode 
        ? 'rgba(102, 126, 234, 0.1), rgba(120, 99, 230, 0.08)' 
        : 'rgba(102, 126, 234, 0.06), rgba(120, 99, 230, 0.04)'
      }, transparent 70%)`,
    pointerEvents: "none",
    transition: "all 0.3s ease",
    borderRadius: "24px",
    zIndex: 0
  };

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  // Add floating particles in the background
  const FloatingParticles = () => {
    return (
      <>
        {[...Array(8)].map((_, i) => {
          const tab = tabs[i % tabs.length];
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                width: "6px",
                height: "6px",
                borderRadius: "50%",
                background: `radial-gradient(circle, ${tab.accent}, transparent)`,
                top: `${10 + (i * 10) % 80}%`,
                left: `${5 + (i * 15) % 90}%`,
                animation: `floatParticle ${15 + i * 2}s ease-in-out infinite`,
                animationDelay: `${i * 0.7}s`,
                opacity: "0.7",
                zIndex: 0
              }}
            />
          );
        })}
      </>
    );
  };

  return (
    <div 
      style={containerStyle}
      onMouseMove={handleMouseMove}
      role="tablist"
      aria-label="Navigation tabs"
    >
      <div style={backgroundStyle} />
      <FloatingParticles />
      
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        
        return (
          <button
            key={tab.id}
            onClick={(e) => handleTabClick(tab.id, e)}
            onMouseEnter={() => setHoveredTab(tab.id)}
            onMouseLeave={() => setHoveredTab(null)}
            style={getTabStyle(tab)}
            role="tab"
            aria-selected={isActive}
            aria-label={`Switch to ${tab.label}`}
          >
            {/* Ripple effects */}
            {ripples
              .filter(ripple => ripple.tabId === tab.id)
              .map(ripple => (
                <div
                  key={ripple.id}
                  style={{
                    position: "absolute",
                    left: ripple.x,
                    top: ripple.y,
                    width: ripple.size,
                    height: ripple.size,
                    borderRadius: "50%",
                    background: "rgba(255, 255, 255, 0.4)",
                    transform: "scale(0)",
                    animation: "rippleEffect 0.6s ease-out forwards",
                    pointerEvents: "none"
                  }}
                />
              ))}

            {/* Active tab glow */}
            {isActive && (
              <div style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                width: "100%",
                height: "100%",
                background: `radial-gradient(circle at center, ${tab.accent}20, transparent 70%)`,
                borderRadius: "16px",
                animation: "pulseGlow 2s ease-in-out infinite",
                zIndex: -1
              }} />
            )}

            {/* Animated sparkle for active tab */}
            {isActive && (
              <Sparkles 
                size={16} 
                style={{
                  position: "absolute",
                  top: "-6px",
                  right: "-6px",
                  color: "#fff",
                  filter: "drop-shadow(0 0 4px rgba(255, 255, 255, 0.8))",
                  animation: "sparkle 1.5s ease-in-out infinite"
                }} 
              />
            )}

            <Icon size={22} style={getIconStyle(tab)} />
            <span style={{
              fontWeight: isActive ? "700" : "600",
              letterSpacing: "0.02em",
              transition: "all 0.3s ease",
              fontSize: "0.95rem"
            }}>
              {tab.label}
            </span>

            {/* Active indicator line */}
            {isActive && (
              <div style={{
                position: "absolute",
                bottom: "-4px",
                left: "50%",
                transform: "translateX(-50%)",
                width: "70%",
                height: "3px",
                background: "rgba(255, 255, 255, 0.9)",
                borderRadius: "2px",
                animation: "slideIn 0.3s ease-out",
                boxShadow: `0 0 12px ${tab.accent}`
              }} />
            )}
          </button>
        );
      })}

      <style dangerouslySetInnerHTML={{
        __html: `
        @keyframes rippleEffect {
          to {
            transform: scale(4);
            opacity: 0;
          }
        }
        
        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-8px);
          }
        }
        
        @keyframes slideIn {
          from {
            width: 0%;
            opacity: 0;
          }
          to {
            width: 70%;
            opacity: 1;
          }
        }
        
        @keyframes floatParticle {
          0%, 100% {
            transform: translateY(0) translateX(0);
            opacity: 0.4;
          }
          25% {
            transform: translateY(-15px) translateX(10px);
            opacity: 0.7;
          }
          50% {
            transform: translateY(-25px) translateX(-5px);
            opacity: 0.5;
          }
          75% {
            transform: translateY(-15px) translateX(-10px);
            opacity: 0.6;
          }
        }
        
        @keyframes pulseGlow {
          0%, 100% {
            opacity: 0.6;
          }
          50% {
            opacity: 0.8;
          }
        }
        
        @keyframes sparkle {
          0%, 100% {
            opacity: 1;
            transform: scale(1) rotate(0deg);
          }
          50% {
            opacity: 0.8;
            transform: scale(1.2) rotate(180deg);
          }
        }
        
        button:focus-visible {
          outline: 2px solid rgba(139, 92, 246, 0.6);
          outline-offset: 4px;
        }
        
        @media (hover: hover) {
          button:hover {
            transform: translateY(-3px) scale(1.03) !important;
          }
        }
        
        @media (prefers-reduced-motion: reduce) {
          * {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
        
        @media (max-width: 768px) {
          .tab-container {
            flex-direction: column;
            gap: 12px;
          }
          
          button {
            width: 100%;
            justify-content: center;
          }
        }
        `
      }} />
    </div>
  );
}