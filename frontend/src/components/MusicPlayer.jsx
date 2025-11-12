import React, { useState, useRef, useEffect } from 'react'
import { Play, Pause, SkipForward, SkipBack, Volume2, ExternalLink, Music, Globe, Heart, Shuffle } from 'lucide-react'

export default function MusicPlayer({ darkMode, tracks, emotion, language, isVisible, onClose }) {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [duration, setDuration] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [volume, setVolume] = useState(0.7)
  const [isShuffled, setIsShuffled] = useState(false)
  const audioRef = useRef(null)

  const currentTrack = tracks?.[currentTrackIndex]

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume
    }
  }, [volume])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const updateTime = () => setCurrentTime(audio.currentTime)
    const updateDuration = () => setDuration(audio.duration)
    const handleEnded = () => {
      setIsPlaying(false)
      nextTrack()
    }

    audio.addEventListener('timeupdate', updateTime)
    audio.addEventListener('loadedmetadata', updateDuration)
    audio.addEventListener('ended', handleEnded)

    return () => {
      audio.removeEventListener('timeupdate', updateTime)
      audio.removeEventListener('loadedmetadata', updateDuration)
      audio.removeEventListener('ended', handleEnded)
    }
  }, [currentTrackIndex])

  const togglePlayPause = () => {
    if (!audioRef.current || !currentTrack?.preview_url) return

    if (isPlaying) {
      audioRef.current.pause()
    } else {
      audioRef.current.play()
    }
    setIsPlaying(!isPlaying)
  }

  const nextTrack = () => {
    if (!tracks || tracks.length === 0) return
    
    if (isShuffled) {
      setCurrentTrackIndex(Math.floor(Math.random() * tracks.length))
    } else {
      setCurrentTrackIndex((prev) => (prev + 1) % tracks.length)
    }
    setIsPlaying(false)
    setCurrentTime(0)
  }

  const previousTrack = () => {
    if (!tracks || tracks.length === 0) return
    
    if (isShuffled) {
      setCurrentTrackIndex(Math.floor(Math.random() * tracks.length))
    } else {
      setCurrentTrackIndex((prev) => (prev - 1 + tracks.length) % tracks.length)
    }
    setIsPlaying(false)
    setCurrentTime(0)
  }

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  const getEmotionRecommendationText = (emotion) => {
    const recommendations = {
      happy: "Keep the energy high! 🎉",
      sad: "Here's some uplifting music to brighten your day 🌟",
      angry: "Let's calm down with some soothing tunes 😌",
      fear: "Comforting music to ease your mind 🤗",
      surprise: "Something exciting to match your vibe! ⚡",
      disgust: "Fresh, positive vibes coming your way 🌸",
      neutral: "Popular hits just for you 🎵"
    }
    return recommendations[emotion?.toLowerCase()] || "Enjoy the music! 🎵"
  }

  if (!isVisible || !tracks || tracks.length === 0) {
    return null
  }

  return (
    <div style={{
      position: 'fixed',
      bottom: '2rem',
      right: '2rem',
      width: '400px',
      maxWidth: '90vw',
      background: darkMode 
        ? 'linear-gradient(135deg, rgba(31,41,55,0.95), rgba(55,65,81,0.9))'
        : 'linear-gradient(135deg, rgba(255,255,255,0.95), rgba(248,250,252,0.9))',
      backdropFilter: 'blur(20px)',
      borderRadius: '1.5rem',
      padding: '1.5rem',
      border: `1px solid ${darkMode ? 'rgba(75,85,99,0.5)' : 'rgba(229,231,235,0.8)'}`,
      boxShadow: darkMode 
        ? '0 20px 40px rgba(0,0,0,0.3)' 
        : '0 20px 40px rgba(0,0,0,0.1)',
      zIndex: 1000,
      animation: 'slideUp 0.3s ease-out'
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '1rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Music size={20} color="#8b5cf6" />
          <h3 style={{
            margin: 0,
            fontSize: '1.1rem',
            fontWeight: 700,
            color: darkMode ? '#f3f4f6' : '#111827'
          }}>
            Music for Your Mood
          </h3>
        </div>
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            color: darkMode ? '#9ca3af' : '#6b7280',
            cursor: 'pointer',
            fontSize: '1.5rem'
          }}
        >
          ×
        </button>
      </div>

      {/* Emotion & Language Info */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        marginBottom: '1rem',
        padding: '0.75rem',
        background: darkMode 
          ? 'rgba(139,92,246,0.1)' 
          : 'rgba(139,92,246,0.05)',
        borderRadius: '1rem',
        border: `1px solid ${darkMode ? 'rgba(139,92,246,0.2)' : 'rgba(139,92,246,0.15)'}`
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <Heart size={16} color="#ec4899" />
          <span style={{
            fontSize: '0.9rem',
            fontWeight: 600,
            color: darkMode ? '#f3f4f6' : '#111827',
            textTransform: 'capitalize'
          }}>
            {emotion}
          </span>
        </div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <Globe size={16} color="#8b5cf6" />
          <span style={{
            fontSize: '0.9rem',
            fontWeight: 600,
            color: darkMode ? '#f3f4f6' : '#111827',
            textTransform: 'capitalize'
          }}>
            {language}
          </span>
        </div>
      </div>

      {/* Recommendation Message */}
      <p style={{
        fontSize: '0.9rem',
        color: darkMode ? '#d1d5db' : '#4b5563',
        textAlign: 'center',
        margin: '0 0 1.5rem 0',
        fontStyle: 'italic'
      }}>
        {getEmotionRecommendationText(emotion)}
      </p>

      {/* Current Track Info */}
      {currentTrack && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          marginBottom: '1.5rem'
        }}>
          {currentTrack.image && (
            <img 
              src={currentTrack.image} 
              alt="Album cover"
              style={{
                width: '60px',
                height: '60px',
                borderRadius: '0.75rem',
                objectFit: 'cover',
                border: `1px solid ${darkMode ? '#4b5563' : '#d1d5db'}`
              }}
            />
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <h4 style={{
              margin: '0 0 0.25rem 0',
              fontSize: '1rem',
              fontWeight: 600,
              color: darkMode ? '#f3f4f6' : '#111827',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>
              {currentTrack.name}
            </h4>
            <p style={{
              margin: 0,
              fontSize: '0.85rem',
              color: darkMode ? '#9ca3af' : '#6b7280',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>
              {currentTrack.artist}
            </p>
          </div>
          <a
            href={currentTrack.external_url}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              padding: '0.5rem',
              borderRadius: '0.5rem',
              background: '#1db954',
              color: 'white',
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <ExternalLink size={16} />
          </a>
        </div>
      )}

      {/* Audio Element */}
      {currentTrack?.preview_url && (
        <audio
          ref={audioRef}
          src={currentTrack.preview_url}
          onLoadedData={() => setIsPlaying(false)}
        />
      )}

      {/* Progress Bar */}
      {currentTrack?.preview_url && (
        <div style={{ marginBottom: '1rem' }}>
          <div style={{
            width: '100%',
            height: '4px',
            background: darkMode ? '#374151' : '#e5e7eb',
            borderRadius: '2px',
            overflow: 'hidden'
          }}>
            <div style={{
              height: '100%',
              background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
              width: `${duration ? (currentTime / duration) * 100 : 0}%`,
              transition: 'width 0.1s'
            }} />
          </div>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.75rem',
            color: darkMode ? '#9ca3af' : '#6b7280',
            marginTop: '0.25rem'
          }}>
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration || 30)}</span>
          </div>
        </div>
      )}

      {/* Controls */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1rem',
        marginBottom: '1rem'
      }}>
        <button
          onClick={() => setIsShuffled(!isShuffled)}
          style={{
            background: isShuffled ? '#8b5cf6' : 'none',
            border: 'none',
            color: isShuffled ? 'white' : (darkMode ? '#9ca3af' : '#6b7280'),
            cursor: 'pointer',
            padding: '0.5rem',
            borderRadius: '0.5rem'
          }}
        >
          <Shuffle size={18} />
        </button>
        
        <button
          onClick={previousTrack}
          style={{
            background: 'none',
            border: 'none',
            color: darkMode ? '#f3f4f6' : '#111827',
            cursor: 'pointer',
            padding: '0.5rem'
          }}
        >
          <SkipBack size={24} />
        </button>
        
        <button
          onClick={togglePlayPause}
          disabled={!currentTrack?.preview_url}
          style={{
            width: '50px',
            height: '50px',
            borderRadius: '50%',
            background: currentTrack?.preview_url 
              ? 'linear-gradient(135deg, #8b5cf6, #ec4899)'
              : (darkMode ? '#374151' : '#e5e7eb'),
            border: 'none',
            color: 'white',
            cursor: currentTrack?.preview_url ? 'pointer' : 'not-allowed',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: currentTrack?.preview_url ? 1 : 0.5
          }}
        >
          {isPlaying ? <Pause size={20} /> : <Play size={20} />}
        </button>
        
        <button
          onClick={nextTrack}
          style={{
            background: 'none',
            border: 'none',
            color: darkMode ? '#f3f4f6' : '#111827',
            cursor: 'pointer',
            padding: '0.5rem'
          }}
        >
          <SkipForward size={24} />
        </button>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <Volume2 size={16} color={darkMode ? '#9ca3af' : '#6b7280'} />
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            style={{
              width: '60px',
              accentColor: '#8b5cf6'
            }}
          />
        </div>
      </div>

      {/* Track List Preview */}
      <div style={{
        maxHeight: '150px',
        overflowY: 'auto',
        background: darkMode 
          ? 'rgba(75,85,99,0.3)' 
          : 'rgba(248,250,252,0.5)',
        borderRadius: '1rem',
        padding: '0.75rem'
      }}>
        <h5 style={{
          margin: '0 0 0.75rem 0',
          fontSize: '0.9rem',
          fontWeight: 600,
          color: darkMode ? '#d1d5db' : '#4b5563'
        }}>
          Playlist ({tracks.length} songs)
        </h5>
        {tracks.slice(0, 5).map((track, index) => (
          <div
            key={track.id}
            onClick={() => {
              setCurrentTrackIndex(index)
              setIsPlaying(false)
              setCurrentTime(0)
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.5rem',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              background: index === currentTrackIndex 
                ? (darkMode ? 'rgba(139,92,246,0.2)' : 'rgba(139,92,246,0.1)')
                : 'transparent',
              border: index === currentTrackIndex 
                ? `1px solid ${darkMode ? 'rgba(139,92,246,0.3)' : 'rgba(139,92,246,0.2)'}`
                : '1px solid transparent',
              marginBottom: '0.25rem',
              transition: 'all 0.2s'
            }}
          >
            {track.image && (
              <img 
                src={track.image} 
                alt=""
                style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '0.25rem',
                  objectFit: 'cover'
                }}
              />
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontSize: '0.8rem',
                fontWeight: 500,
                color: darkMode ? '#f3f4f6' : '#111827',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}>
                {track.name}
              </div>
              <div style={{
                fontSize: '0.7rem',
                color: darkMode ? '#9ca3af' : '#6b7280',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}>
                {track.artist}
              </div>
            </div>
            {!track.preview_url && (
              <span style={{
                fontSize: '0.7rem',
                color: darkMode ? '#ef4444' : '#dc2626',
                background: darkMode ? 'rgba(239,68,68,0.1)' : 'rgba(220,38,38,0.1)',
                padding: '0.125rem 0.25rem',
                borderRadius: '0.25rem'
              }}>
                No Preview
              </span>
            )}
          </div>
        ))}
        {tracks.length > 5 && (
          <div style={{
            textAlign: 'center',
            fontSize: '0.8rem',
            color: darkMode ? '#9ca3af' : '#6b7280',
            fontStyle: 'italic',
            marginTop: '0.5rem'
          }}>
            +{tracks.length - 5} more songs...
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes slideUp {
          from {
            transform: translateY(100%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  )
}