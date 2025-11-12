import React, { useState, useEffect } from 'react'
import { Moon, Sun, Settings } from 'lucide-react'
import bg1 from '../assets/bg1.jpeg'

export default function UniqueEmotionHeader({
  darkMode = true, // Set default to dark mode
  setDarkMode = () => {},
  showSettings = false,
  setShowSettings = () => {},
}) {
  const [emotionState, setEmotionState] = useState('joy')
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [time, setTime] = useState(0)

  // Track mouse movement for interactive effects
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY })
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  // Animate time for flowing effects
  useEffect(() => {
    const interval = setInterval(() => {
      setTime(Date.now() * 0.001)
    }, 16)
    return () => clearInterval(interval)
  }, [])

  // Cycle emotions
  useEffect(() => {
    const emotions = ['joy', 'peace', 'energy', 'focus', 'dream']
    let index = 0
    const interval = setInterval(() => {
      index = (index + 1) % emotions.length
      setEmotionState(emotions[index])
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  // Emotion themes - optimized for dark mode
  const getEmotionTheme = () => {
    const themes = {
      joy: { color: '#ff6b9d', accent: '#feca57', glow: '#ff9ff3' },
      peace: { color: '#74b9ff', accent: '#0984e3', glow: '#81ecec' },
      energy: { color: '#00b894', accent: '#00cec9', glow: '#55a3ff' },
      focus: { color: '#6c5ce7', accent: '#a29bfe', glow: '#fd79a8' },
      dream: { color: '#fd79a8', accent: '#fdcb6e', glow: '#e17055' }
    }
    return themes[emotionState] || themes.joy
  }

  const theme = getEmotionTheme()

  // Enhanced geometric logo for dark mode
  const GeometricLogo = () => (
    <div
      style={{
        position: 'relative',
        width: '80px',
        height: '80px',
        cursor: 'pointer',
        transform: `rotate(${time * 20}deg)`,
        transition: 'transform 0.1s linear',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = `rotate(${time * 20}deg) scale(1.2)`
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = `rotate(${time * 20}deg) scale(1)`
      }}
    >
      {/* Outer glow ring */}
      <div
        style={{
          position: 'absolute',
          width: '70px',
          height: '70px',
          top: '5px',
          left: '5px',
          background: `radial-gradient(circle, ${theme.color}22, transparent 70%)`,
          borderRadius: '50%',
          filter: `blur(8px)`,
          opacity: 0.8,
        }}
      />
      
      {/* Main hexagon */}
      <div
        style={{
          position: 'absolute',
          width: '60px',
          height: '60px',
          top: '10px',
          left: '10px',
          background: `conic-gradient(from 0deg, ${theme.color}, ${theme.accent}, ${theme.glow}, ${theme.color})`,
          clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
          filter: `drop-shadow(0 0 20px ${theme.color}66)`,
        }}
      />
      
      {/* Inner triangle */}
      <div
        style={{
          position: 'absolute',
          width: '30px',
          height: '30px',
          top: '25px',
          left: '25px',
          background: '#0f0f1f',
          clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
          transform: `rotate(${-time * 40}deg)`,
          border: `1px solid ${theme.color}33`,
        }}
      />
      
      {/* Center dot */}
      <div
        style={{
          position: 'absolute',
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          background: theme.glow,
          top: '36px',
          left: '36px',
          boxShadow: `0 0 15px ${theme.glow}`,
          zIndex: 3,
        }}
      />
      
      {/* Corner dots */}
      {[0, 60, 120, 180, 240, 300].map((angle, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            background: theme.glow,
            top: '40px',
            left: '37px',
            transform: `rotate(${angle}deg) translateY(-32px)`,
            boxShadow: `0 0 8px ${theme.glow}`,
            animation: `pulse ${2 + i * 0.2}s ease-in-out infinite`,
            zIndex: 2,
          }}
        />
      ))}
    </div>
  )

  return (
    <div
      style={{
        margin: '1rem 0 4rem 0',
        padding: '0 1rem',
        position: 'relative',
        height: '600px',
        backgroundImage: `url(${bg1})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        overflow: 'hidden',
      }}
    >
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.4; transform: rotate(var(--angle)) translateY(-32px) scale(1); }
          50% { opacity: 1; transform: rotate(var(--angle)) translateY(-32px) scale(1.3); }
        }
        @keyframes flow {
          0% { transform: translateX(-100px) rotate(0deg); }
          100% { transform: translateX(calc(100vw + 100px)) rotate(360deg); }
        }
        @keyframes breathe {
          0%, 100% { transform: scale(1) rotate(0deg); opacity: 0.8; }
          50% { transform: scale(1.2) rotate(180deg); opacity: 1; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
      `}</style>

      {/* Dark mode optimized overlay */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 15, 30, 0.85)',
          zIndex: 1,
        }}
      />

      {/* Animated gradient background */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `
            radial-gradient(circle at 20% 80%, ${theme.color}15 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, ${theme.accent}10 0%, transparent 50%),
            radial-gradient(circle at 40% 40%, ${theme.glow}05 0%, transparent 50%)
          `,
          animation: 'float 8s ease-in-out infinite',
          zIndex: 0,
        }}
      />

      {/* Floating geometric shapes */}
      {[...Array(8)].map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            width: `${20 + i * 3}px`,
            height: `${20 + i * 3}px`,
            background: `linear-gradient(45deg, ${theme.color}15, ${theme.accent}15)`,
            clipPath: i % 3 === 0 
              ? 'polygon(50% 0%, 0% 100%, 100% 100%)' 
              : i % 3 === 1
              ? 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)'
              : 'circle(50%)',
            top: `${15 + i * 8}%`,
            left: '-60px',
            animation: `flow ${20 + i * 4}s linear infinite`,
            animationDelay: `${i * 1.5}s`,
            opacity: 0.3,
            zIndex: 2,
            filter: 'blur(0.5px)',
          }}
        />
      ))}

      {/* Main content container */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'relative',
          zIndex: 10,
          height: '100%',
          maxWidth: '1400px',
          margin: '0 auto',
          padding: '0 2rem',
        }}
      >
        {/* Left section - Brand identity */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '2.5rem',
            padding: '1rem 0',
          }}
        >
          <GeometricLogo />
          
          <div
            style={{
              position: 'relative',
            }}
          >
            {/* Main title with enhanced dark mode styling */}
            <h1
              style={{
                margin: 0,
                fontSize: '5rem',
                fontWeight: '900',
                background: `linear-gradient(135deg, ${theme.color} 0%, ${theme.accent} 50%, ${theme.glow} 100%)`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                letterSpacing: '-0.03em',
                position: 'relative',
                textShadow: `0 0 60px ${theme.color}66`,
                transform: `skew(-3deg, 0deg)`,
                lineHeight: 0.9,
              }}
            >
              FLUX
            </h1>
            
            {/* Subtitle with enhanced design */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                marginTop: '0.75rem',
                marginLeft: '0.25rem',
              }}
            >
              <div
                style={{
                  width: '80px',
                  height: '3px',
                  background: `linear-gradient(90deg, ${theme.color}, ${theme.accent}80, transparent)`,
                  borderRadius: '2px',
                  boxShadow: `0 0 10px ${theme.color}33`,
                }}
              />
              <span
                style={{
                  fontSize: '1.1rem',
                  color: '#cbd5e1',
                  fontWeight: '600',
                  letterSpacing: '0.15em',
                  textTransform: 'uppercase',
                  background: 'rgba(255, 255, 255, 0.05)',
                  padding: '0.5rem 1rem',
                  borderRadius: '25px',
                  backdropFilter: 'blur(10px)',
                  border: `1px solid ${theme.color}20`,
                }}
              >
                Emotion Intelligence
              </span>
            </div>

            {/* Enhanced status indicator */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                marginTop: '1.5rem',
                marginLeft: '0.25rem',
                background: 'rgba(255, 255, 255, 0.03)',
                padding: '0.75rem 1.25rem',
                borderRadius: '50px',
                backdropFilter: 'blur(10px)',
                border: `1px solid ${theme.color}15`,
                maxWidth: 'fit-content',
              }}
            >
              <div
                style={{
                  width: '14px',
                  height: '14px',
                  borderRadius: '50%',
                  background: `radial-gradient(circle, ${theme.color}, ${theme.accent})`,
                  boxShadow: `0 0 20px ${theme.color}aa`,
                  animation: 'breathe 3s ease-in-out infinite',
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  fontSize: '0.95rem',
                  color: '#e2e8f0',
                  fontWeight: '500',
                  textTransform: 'capitalize',
                  letterSpacing: '0.05em',
                }}
              >
                Sensing <strong style={{ color: theme.color }}>{emotionState}</strong> patterns
              </span>
            </div>
          </div>
        </div>

        {/* Right section - Enhanced controls for dark mode */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '1.5rem',
            alignItems: 'center',
            padding: '1rem 0',
          }}
        >
          {/* Enhanced theme toggle */}
          <div
            onClick={() => setDarkMode(!darkMode)}
            style={{
              width: '70px',
              height: '70px',
              borderRadius: '50%',
              background: `conic-gradient(from 0deg, ${theme.color}33, ${theme.accent}33, ${theme.glow}33, ${theme.color}33)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
              backdropFilter: 'blur(20px)',
              border: `2px solid ${theme.color}44`,
              boxShadow: `
                0 8px 32px ${theme.color}33,
                inset 0 1px 0 ${theme.color}22
              `,
              position: 'relative',
              overflow: 'hidden',
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'scale(1.15) rotate(180deg)'
              e.target.style.boxShadow = `0 15px 40px ${theme.color}55, inset 0 1px 0 ${theme.color}33`
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'scale(1) rotate(0deg)'
              e.target.style.boxShadow = `0 8px 32px ${theme.color}33, inset 0 1px 0 ${theme.color}22`
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: '4px',
                borderRadius: '50%',
                background: '#0f0f1f',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            />
            {darkMode ? (
              <Sun size={28} color={theme.color} style={{ zIndex: 2, filter: 'drop-shadow(0 0 8px ${theme.color}66)' }} />
            ) : (
              <Moon size={28} color={theme.accent} style={{ zIndex: 2, filter: 'drop-shadow(0 0 8px ${theme.accent}66)' }} />
            )}
          </div>

          {/* Enhanced settings button */}
          <div
            onClick={() => setShowSettings(!showSettings)}
            style={{
              width: '70px',
              height: '70px',
              borderRadius: '50%',
              background: showSettings 
                ? `conic-gradient(from 0deg, ${theme.color}, ${theme.accent}, ${theme.glow}, ${theme.color})`
                : `conic-gradient(from 0deg, ${theme.color}33, ${theme.accent}33, ${theme.glow}33, ${theme.color}33)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
              backdropFilter: 'blur(20px)',
              border: showSettings ? `2px solid ${theme.color}` : `2px solid ${theme.color}44`,
              boxShadow: showSettings 
                ? `0 15px 40px ${theme.color}66, inset 0 1px 0 ${theme.color}44` 
                : `0 8px 32px ${theme.color}33, inset 0 1px 0 ${theme.color}22`,
              position: 'relative',
              overflow: 'hidden',
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'scale(1.15)'
              if (!showSettings) {
                e.target.style.boxShadow = `0 15px 40px ${theme.color}55, inset 0 1px 0 ${theme.color}33`
              }
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'scale(1)'
              e.target.style.boxShadow = showSettings 
                ? `0 15px 40px ${theme.color}66, inset 0 1px 0 ${theme.color}44` 
                : `0 8px 32px ${theme.color}33, inset 0 1px 0 ${theme.color}22`
            }}
          >
            {!showSettings && (
              <div
                style={{
                  position: 'absolute',
                  inset: '4px',
                  borderRadius: '50%',
                  background: '#0f0f1f',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              />
            )}
            <Settings 
              size={28} 
              color={showSettings ? '#0f0f1f' : theme.color}
              style={{ 
                zIndex: 2,
                transform: showSettings ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.4s ease',
                filter: showSettings ? 'none' : 'drop-shadow(0 0 8px ${theme.color}66)'
              }} 
            />
          </div>
        </div>
      </div>

      {/* Enhanced accent line */}
      <div
        style={{
          position: 'absolute',
          bottom: '0',
          left: '0',
          right: '0',
          height: '2px',
          background: `linear-gradient(90deg, transparent, ${theme.color}aa, ${theme.accent}aa, ${theme.glow}aa, transparent)`,
          boxShadow: `0 0 20px ${theme.color}33`,
          zIndex: 2,
        }}
      />

      {/* Floating particles */}
      {[...Array(12)].map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            width: '4px',
            height: '4px',
            borderRadius: '50%',
            background: theme.glow,
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            opacity: Math.random() * 0.6 + 0.2,
            animation: `float ${Math.random() * 10 + 5}s ease-in-out infinite`,
            animationDelay: `${Math.random() * 5}s`,
            zIndex: 1,
          }}
        />
      ))}
    </div>
  )
}