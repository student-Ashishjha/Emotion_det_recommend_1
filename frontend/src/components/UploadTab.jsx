import React, { useRef, useCallback, useState, useEffect } from 'react'
import { Upload, Trash2, BarChart3, BookOpen, Play, Image, Video, Eye, FileText, Music, Globe, Volume2, SkipForward, SkipBack, Pause, ExternalLink, Heart, Shuffle } from 'lucide-react'

export default function UploadTab({
  darkMode,
  uploadType,
  setUploadType,
  selectedFile,
  setSelectedFile,
  emotionResult,
  setEmotionResult,
  uploadMessage,
  setUploadMessage,
  isProcessing,
  setIsProcessing,
  detectionHistory,
  setDetectionHistory,
  confidence
}) {
  const fileInputRef = useRef(null)
  const previewUrl = selectedFile ? URL.createObjectURL(selectedFile) : null
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768)
  const [isDragActive, setIsDragActive] = useState(false)
  const [showTutorial, setShowTutorial] = useState(true)
  
  // Music recommendation states
  const [showLanguageSelection, setShowLanguageSelection] = useState(false)
  const [musicTracks, setMusicTracks] = useState([])
  const [showMusicPlayer, setShowMusicPlayer] = useState(false)
  const [selectedLanguage, setSelectedLanguage] = useState('english')
  const [isLoadingMusic, setIsLoadingMusic] = useState(false)
  
  // Music player states
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [duration, setDuration] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [volume, setVolume] = useState(0.7)
  const [isShuffled, setIsShuffled] = useState(false)
  const audioRef = useRef(null)

  const currentTrack = musicTracks?.[currentTrackIndex]

  // Music Player Functions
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
    if (!musicTracks || musicTracks.length === 0) return
    
    if (isShuffled) {
      setCurrentTrackIndex(Math.floor(Math.random() * musicTracks.length))
    } else {
      setCurrentTrackIndex((prev) => (prev + 1) % musicTracks.length)
    }
    setIsPlaying(false)
    setCurrentTime(0)
  }

  const previousTrack = () => {
    if (!musicTracks || musicTracks.length === 0) return
    
    if (isShuffled) {
      setCurrentTrackIndex(Math.floor(Math.random() * musicTracks.length))
    } else {
      setCurrentTrackIndex((prev) => (prev - 1 + musicTracks.length) % musicTracks.length)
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
      happy: "Keep the energy high!",
      sad: "Here's some uplifting music to brighten your day",
      angry: "Let's calm down with some soothing tunes",
      fear: "Comforting music to ease your mind",
      surprise: "Something exciting to match your vibe!",
      disgust: "Fresh, positive vibes coming your way",
      neutral: "Popular hits just for you"
    }
    return recommendations[emotion?.toLowerCase()] || "Enjoy the music!"
  }

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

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

  const getEmotionColor = (emotion) => {
    const colors = {
      happy: '#facc15', sad: '#60a5fa', angry: '#f87171',
      surprised: '#a78bfa', fear: '#9ca3af', disgust: '#4ade80', neutral: '#d1d5db'
    }
    return colors[emotion?.toLowerCase()] || '#d1d5db'
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    setSelectedFile(file)
    setEmotionResult(null)
    setUploadMessage('')
    setShowTutorial(false)
    setShowLanguageSelection(false)
    setShowMusicPlayer(false)
  }

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setIsDragActive(false)
    const file = e.dataTransfer.files[0]
    if (file) {
      setSelectedFile(file)
      setShowTutorial(false)
      setShowLanguageSelection(false)
      setShowMusicPlayer(false)
    }
  }, [setSelectedFile])

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    setIsDragActive(true)
  }, [])

  const handleDragLeave = useCallback(() => setIsDragActive(false), [])

  const handleUpload = async () => {
    if (!selectedFile) return
    setIsProcessing(true)
    const formData = new FormData()
    formData.append('file', selectedFile)
    try {
      let uploadUrl = uploadType === 'image'
        ? 'http://localhost:8000/upload/image'
        : 'http://localhost:8000/upload/video'
      const uploadResponse = await fetch(uploadUrl, {
        method: 'POST',
        body: formData,
      })
      const uploadData = await uploadResponse.json()
      setUploadMessage(uploadData.message || 'Upload completed.')

      if (uploadType === 'image') {
        const detectResponse = await fetch('http://localhost:8000/detect_emotion', {
          method: 'POST',
          body: formData,
        })
        const detectData = await detectResponse.json()
        setEmotionResult(detectData)
        const historyItem = {
          id: Date.now(),
          timestamp: new Date().toLocaleString(),
          fileName: selectedFile.name,
          result: detectData
        }
        setDetectionHistory(prev => [historyItem, ...prev.slice(0, 9)])
        
        if (detectData.faces && detectData.faces.length > 0) {
          setShowLanguageSelection(true)
        }
      }
    } catch (error) {
      setUploadMessage('Upload failed: ' + error.message)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleMusicRecommendation = async (language) => {
    if (!emotionResult?.faces?.[0]?.emotion) return
    
    setIsLoadingMusic(true)
    setSelectedLanguage(language)
    
    try {
      const response = await fetch('http://localhost:8000/recommend_music', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          emotion: emotionResult.faces[0].emotion,
          language: language
        })
      })
      
      const data = await response.json()
      
      if (response.ok && data.tracks) {
        setMusicTracks(data.tracks)
        setShowMusicPlayer(true)
        setShowLanguageSelection(false)
      } else {
        setUploadMessage('Failed to get music recommendations: ' + (data.message || 'Unknown error'))
      }
    } catch (error) {
      setUploadMessage('Music recommendation failed: ' + error.message)
    } finally {
      setIsLoadingMusic(false)
    }
  }

  const clearPreview = () => {
    setSelectedFile(null)
    setEmotionResult(null)
    setUploadMessage('')
    setShowTutorial(true)
    setShowLanguageSelection(false)
    setShowMusicPlayer(false)
    setMusicTracks([])
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const tutorialSteps = [
    { icon: <Image size={20} />, title: "Choose Media Type", desc: "Select Image or Video mode" },
    { icon: <Upload size={20} />, title: "Upload File", desc: "Drag & drop or click to browse" },
    { icon: <BarChart3 size={20} />, title: "Analyze", desc: "Click analyze to detect emotions" },
    { icon: <Music size={20} />, title: "Get Music", desc: "Choose language and enjoy recommendations" }
  ]

  return (
    <div style={{
      minHeight: '100vh',
      padding: isMobile ? '1rem' : '2rem',
      maxWidth: '1200px',
      margin: '0 auto',
      backgroundImage: 'url(https://images.unsplash.com/photo-1557672172-298e090bd0f1?w=1920&q=80)',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundAttachment: 'fixed',
      position: 'relative'
    }}>
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: darkMode 
          ? 'rgba(17, 24, 39, 0.85)' 
          : 'rgba(255, 255, 255, 0.85)',
        zIndex: 0
      }} />

      {/* Header */}
      <header style={{
        textAlign: 'center',
        marginBottom: '2rem',
        position: 'relative',
        zIndex: 1
      }}>
        <h1 style={{
          fontSize: isMobile ? '1.8rem' : '2.2rem',
          fontWeight: 700,
          margin: 0,
          color: darkMode ? '#f3f4f6' : '#111827',
          marginBottom: '0.5rem'
        }}>
          Emotion Detection & Music
        </h1>
        <p style={{
          fontSize: '1rem',
          color: darkMode ? '#9ca3af' : '#6b7280',
          margin: 0
        }}>
          Upload images to analyze emotions and get music recommendations
        </p>
      </header>

      {/* Tutorial Section */}
      {showTutorial && (
        <section style={{
          marginBottom: '2rem',
          padding: isMobile ? '1.5rem' : '2rem',
          background: darkMode 
            ? 'rgba(31,41,55,0.9)'
            : 'rgba(255,255,255,0.9)',
          borderRadius: '1rem',
          border: `1px solid ${darkMode ? '#374151' : '#e5e7eb'}`,
          position: 'relative',
          zIndex: 1
        }}>
          <h2 style={{
            fontSize: '1.2rem',
            fontWeight: 600,
            margin: '0 0 1rem 0',
            color: darkMode ? '#f3f4f6' : '#111827'
          }}>
            How It Works
          </h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)',
            gap: '1rem'
          }}>
            {tutorialSteps.map((step, idx) => (
              <div key={idx} style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.75rem',
                padding: '1rem',
                background: darkMode ? 'rgba(55,65,81,0.5)' : 'rgba(248,250,252,0.8)',
                borderRadius: '0.75rem',
                border: `1px solid ${darkMode ? '#4b5563' : '#e5e7eb'}`
              }}>
                <div style={{
                  padding: '0.5rem',
                  background: '#8b5cf6',
                  borderRadius: '0.5rem',
                  color: 'white',
                  flexShrink: 0
                }}>
                  {step.icon}
                </div>
                <div>
                  <h3 style={{
                    fontSize: '0.95rem',
                    fontWeight: 600,
                    margin: '0 0 0.25rem 0',
                    color: darkMode ? '#f3f4f6' : '#111827'
                  }}>
                    {idx + 1}. {step.title}
                  </h3>
                  <p style={{
                    fontSize: '0.85rem',
                    color: darkMode ? '#9ca3af' : '#6b7280',
                    margin: 0
                  }}>
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Main Content */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
        gap: isMobile ? '2rem' : '2rem'
      }}>
        {/* Upload Section */}
        <section style={{
          background: darkMode 
            ? 'rgba(31,41,55,0.9)'
            : 'rgba(255,255,255,0.9)',
          padding: isMobile ? '1.5rem' : '2rem',
          borderRadius: '1rem',
          border: `1px solid ${darkMode ? '#374151' : '#e5e7eb'}`,
          position: 'relative',
          zIndex: 1
        }}>
          <h2 style={{
            fontSize: '1.1rem',
            fontWeight: 600,
            marginBottom: '1.5rem',
            color: darkMode ? '#f3f4f6' : '#111827'
          }}>
            Upload Media
          </h2>

          {/* Type Selection */}
          <div style={{
            display: 'flex',
            gap: '0.75rem',
            marginBottom: '1.5rem'
          }}>
            {['image', 'video'].map(type => (
              <button
                key={type}
                onClick={() => {
                  setUploadType(type)
                  clearPreview()
                }}
                style={{
                  padding: '0.75rem 1.25rem',
                  borderRadius: '0.75rem',
                  background: uploadType === type
                    ? '#8b5cf6'
                    : (darkMode ? '#374151' : '#f3f4f6'),
                  color: uploadType === type ? '#fff' : (darkMode ? '#d1d5db' : '#374151'),
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  textTransform: 'capitalize'
                }}
              >
                {type}
              </button>
            ))}
          </div>

          {/* Drop Zone */}
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
            style={{
              border: `2px dashed ${isDragActive ? '#8b5cf6' : (darkMode ? '#4b5563' : '#d1d5db')}`,
              borderRadius: '1rem',
              padding: isMobile ? '2rem 1rem' : '3rem 2rem',
              textAlign: 'center',
              cursor: 'pointer',
              background: isDragActive
                ? (darkMode ? 'rgba(139,92,246,0.1)' : 'rgba(139,92,246,0.05)')
                : 'transparent',
              transition: 'all 0.3s',
              marginBottom: '1.5rem'
            }}
          >
            <Upload size={48} color={isDragActive ? '#8b5cf6' : '#9ca3af'} style={{ marginBottom: '1rem' }} />
            <div>
              <p style={{
                fontSize: '1.1rem',
                fontWeight: 600,
                color: darkMode ? '#f3f4f6' : '#111827',
                margin: '0 0 0.5rem 0'
              }}>
                Drop your {uploadType} here or <span style={{ color: '#8b5cf6', textDecoration: 'underline' }}>browse</span>
              </p>
              <p style={{
                fontSize: '0.9rem',
                color: '#6b7280',
                margin: 0
              }}>
                Supports {uploadType === 'image' ? 'JPG, PNG, WebP' : 'MP4, WebM, AVI'}
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept={uploadType === 'image' ? 'image/*' : 'video/*'}
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
          </div>

          {/* File Actions */}
          {selectedFile && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem'
            }}>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button
                  onClick={handleUpload}
                  disabled={isProcessing}
                  style={{
                    padding: '0.75rem 1.5rem',
                    borderRadius: '0.75rem',
                    background: '#8b5cf6',
                    color: '#fff',
                    border: 'none',
                    fontWeight: 600,
                    cursor: isProcessing ? 'not-allowed' : 'pointer',
                    opacity: isProcessing ? 0.7 : 1,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  {isProcessing ? (
                    <div style={{
                      width: '16px',
                      height: '16px',
                      border: '2px solid #fff',
                      borderTop: '2px solid transparent',
                      borderRadius: '50%',
                      animation: 'spin 1s linear infinite'
                    }} />
                  ) : (
                    <BarChart3 size={16} />
                  )}
                  {isProcessing ? 'Analyzing...' : 'Analyze'}
                </button>
                <button
                  onClick={clearPreview}
                  style={{
                    padding: '0.75rem',
                    borderRadius: '0.75rem',
                    background: darkMode ? '#374151' : '#f3f4f6',
                    color: darkMode ? '#d1d5db' : '#374151',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <span style={{
                fontSize: '0.9rem',
                color: '#6b7280',
                maxWidth: '120px',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}>
                {selectedFile.name}
              </span>
            </div>
          )}

          {/* Upload Message */}
          {uploadMessage && (
            <div style={{
              marginTop: '1rem',
              padding: '0.75rem 1rem',
              borderRadius: '0.75rem',
              background: uploadMessage.includes('failed') ? 'rgba(239,68,68,0.1)' : 'rgba(34,197,94,0.1)',
              color: uploadMessage.includes('failed') ? '#ef4444' : '#22c55e',
              border: `1px solid ${uploadMessage.includes('failed') ? 'rgba(239,68,68,0.2)' : 'rgba(34,197,94,0.2)'}`,
              fontWeight: 500
            }}>
              {uploadMessage}
            </div>
          )}
        </section>

        {/* Results Section */}
        <section style={{
          background: darkMode 
            ? 'rgba(31,41,55,0.9)'
            : 'rgba(255,255,255,0.9)',
          padding: isMobile ? '1.5rem' : '2rem',
          borderRadius: '1rem',
          border: `1px solid ${darkMode ? '#374151' : '#e5e7eb'}`,
          position: 'relative',
          zIndex: 1
        }}>
          <h2 style={{
            fontSize: '1.1rem',
            fontWeight: 600,
            marginBottom: '1.5rem',
            color: darkMode ? '#f3f4f6' : '#111827'
          }}>
            Preview & Results
          </h2>

          {/* Empty State */}
          {!previewUrl && !emotionResult && (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '3rem 1rem',
              textAlign: 'center',
              background: darkMode 
                ? 'rgba(55,65,81,0.3)'
                : 'rgba(248,250,252,0.5)',
              borderRadius: '1rem',
              border: `1px dashed ${darkMode ? '#4b5563' : '#cbd5e1'}`
            }}>
              <div style={{
                padding: '1rem',
                background: darkMode 
                  ? 'rgba(139,92,246,0.1)'
                  : 'rgba(139,92,246,0.05)',
                borderRadius: '0.75rem',
                marginBottom: '1.5rem'
              }}>
                <Eye size={32} color={darkMode ? '#9ca3af' : '#6b7280'} />
              </div>
              <h3 style={{
                fontSize: '1.1rem',
                fontWeight: 600,
                color: darkMode ? '#d1d5db' : '#475569',
                margin: '0 0 0.5rem 0'
              }}>
                Ready for Analysis
              </h3>
              <p style={{
                fontSize: '0.9rem',
                color: darkMode ? '#9ca3af' : '#64748b',
                margin: 0,
                maxWidth: '280px'
              }}>
                Upload an {uploadType} to see preview and emotion detection results here
              </p>
            </div>
          )}

          {/* Preview */}
          {previewUrl && (
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                marginBottom: '0.75rem'
              }}>
                <FileText size={16} color={darkMode ? '#9ca3af' : '#6b7280'} />
                <span style={{
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  color: darkMode ? '#d1d5db' : '#475569'
                }}>
                  Media Preview
                </span>
              </div>
              {uploadType === 'image' ? (
                <img
                  src={previewUrl}
                  alt="Preview"
                  style={{
                    width: '100%',
                    height: '200px',
                    objectFit: 'cover',
                    borderRadius: '0.75rem',
                    border: `1px solid ${darkMode ? '#4b5563' : '#cbd5e1'}`
                  }}
                />
              ) : (
                <video
                  src={previewUrl}
                  controls
                  style={{
                    width: '100%',
                    height: '200px',
                    objectFit: 'cover',
                    borderRadius: '0.75rem',
                    border: `1px solid ${darkMode ? '#4b5563' : '#cbd5e1'}`
                  }}
                />
              )}
            </div>
          )}

          {/* Results */}
          {emotionResult && (
            <div>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                marginBottom: '1rem'
              }}>
                <BarChart3 size={16} color="#8b5cf6" />
                <h3 style={{
                  fontSize: '1rem',
                  fontWeight: 600,
                  margin: 0,
                  color: darkMode ? '#f3f4f6' : '#111827'
                }}>
                  Detection Results
                </h3>
              </div>
              {emotionResult.faces?.length > 0 ? (
                emotionResult.faces.map((face, idx) => (
                  <div key={idx} style={{
                    padding: '1rem',
                    borderRadius: '0.75rem',
                    background: darkMode 
                      ? 'rgba(55,65,81,0.5)'
                      : 'rgba(248,250,252,0.7)',
                    marginBottom: '1rem',
                    border: `1px solid ${darkMode ? '#4b5563' : '#cbd5e1'}`
                  }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '0.75rem'
                    }}>
                      <span style={{ fontWeight: 600, color: darkMode ? '#f3f4f6' : '#111827' }}>
                        Face {idx + 1}
                      </span>
                      <span style={{
                        fontSize: '1.1rem',
                        color: getEmotionColor(face.emotion),
                        textTransform: 'capitalize',
                        fontWeight: 700
                      }}>
                        {face.emotion}
                      </span>
                    </div>
                    <div style={{
                      width: '100%',
                      height: '8px',
                      background: darkMode ? '#374151' : '#e5e7eb',
                      borderRadius: '4px',
                      overflow: 'hidden',
                      marginBottom: '0.5rem'
                    }}>
                      <div style={{
                        height: '100%',
                        background: '#8b5cf6',
                        width: `${face.confidence * 100}%`,
                        transition: 'width 0.5s ease'
                      }} />
                    </div>
                    <div style={{
                      fontSize: '0.9rem',
                      color: darkMode ? '#9ca3af' : '#6b7280'
                    }}>
                      Confidence: {(face.confidence * 100).toFixed(1)}%
                    </div>
                  </div>
                ))
              ) : (
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  padding: '2rem',
                  background: darkMode 
                    ? 'rgba(55,65,81,0.3)'
                    : 'rgba(248,250,252,0.5)',
                  borderRadius: '0.75rem',
                  border: `1px dashed ${darkMode ? '#4b5563' : '#cbd5e1'}`,
                  textAlign: 'center'
                }}>
                  <div style={{
                    padding: '0.75rem',
                    background: darkMode ? 'rgba(239,68,68,0.1)' : 'rgba(239,68,68,0.05)',
                    borderRadius: '0.5rem',
                    marginBottom: '1rem'
                  }}>
                    <Eye size={24} color="#ef4444" />
                  </div>
                  <p style={{
                    color: darkMode ? '#9ca3af' : '#6b7280',
                    fontStyle: 'italic',
                    margin: 0,
                    fontSize: '0.95rem'
                  }}>
                    No faces detected in the uploaded media.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Language Selection */}
          {showLanguageSelection && (
            <div style={{
              marginTop: '1.5rem',
              padding: '1.5rem',
              background: darkMode 
                ? 'rgba(139,92,246,0.1)'
                : 'rgba(139,92,246,0.05)',
              borderRadius: '0.75rem',
              border: `1px solid ${darkMode ? 'rgba(139,92,246,0.2)' : 'rgba(139,92,246,0.15)'}`
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                marginBottom: '1rem'
              }}>
                <Music size={16} color="#8b5cf6" />
                <h3 style={{
                  fontSize: '1rem',
                  fontWeight: 600,
                  margin: 0,
                  color: darkMode ? '#f3f4f6' : '#111827'
                }}>
                  Get Music Recommendations
                </h3>
              </div>
              <p style={{
                fontSize: '0.9rem',
                color: darkMode ? '#d1d5db' : '#4b5563',
                marginBottom: '1rem',
                textAlign: 'center'
              }}>
                Choose your preferred language for music recommendations:
              </p>
              <div style={{
                display: 'flex',
                gap: '1rem',
                justifyContent: 'center'
              }}>
                <button
                  onClick={() => handleMusicRecommendation('english')}
                  disabled={isLoadingMusic}
                  style={{
                    padding: '0.75rem 1.5rem',
                    borderRadius: '0.75rem',
                    background: '#8b5cf6',
                    color: '#fff',
                    border: 'none',
                    fontWeight: 600,
                    cursor: isLoadingMusic ? 'not-allowed' : 'pointer',
                    opacity: isLoadingMusic ? 0.7 : 1,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  <Globe size={16} />
                  English
                </button>
                <button
                  onClick={() => handleMusicRecommendation('hindi')}
                  disabled={isLoadingMusic}
                  style={{
                    padding: '0.75rem 1.5rem',
                    borderRadius: '0.75rem',
                    background: '#f97316',
                    color: '#fff',
                    border: 'none',
                    fontWeight: 600,
                    cursor: isLoadingMusic ? 'not-allowed' : 'pointer',
                    opacity: isLoadingMusic ? 0.7 : 1,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  <Heart size={16} />
                  हिंदी
                </button>
              </div>
              {isLoadingMusic && (
                <div style={{
                  textAlign: 'center',
                  marginTop: '1rem',
                  fontSize: '0.9rem',
                  color: darkMode ? '#9ca3af' : '#6b7280',
                  fontStyle: 'italic'
                }}>
                  Finding perfect music for your mood...
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Music Player */}
      {showMusicPlayer && musicTracks.length > 0 && (
        <div style={{
          position: 'fixed',
          bottom: '2rem',
          right: '2rem',
          width: '400px',
          maxWidth: '90vw',
          background: darkMode 
            ? 'rgba(31,41,55,0.95)'
            : 'rgba(255,255,255,0.95)',
          backdropFilter: 'blur(20px)',
          borderRadius: '1rem',
          padding: '1.5rem',
          border: `1px solid ${darkMode ? '#374151' : '#e5e7eb'}`,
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
              onClick={() => setShowMusicPlayer(false)}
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
            borderRadius: '0.75rem',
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
                {emotionResult?.faces?.[0]?.emotion}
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
                {selectedLanguage}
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
            {getEmotionRecommendationText(emotionResult?.faces?.[0]?.emotion)}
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
                    borderRadius: '0.5rem',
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
                  background: '#8b5cf6',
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
                  ? '#8b5cf6'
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
            maxHeight: '120px',
            overflowY: 'auto',
            background: darkMode 
              ? 'rgba(55,65,81,0.3)' 
              : 'rgba(248,250,252,0.5)',
            borderRadius: '0.75rem',
            padding: '0.75rem'
          }}>
            <h5 style={{
              margin: '0 0 0.75rem 0',
              fontSize: '0.9rem',
              fontWeight: 600,
              color: darkMode ? '#d1d5db' : '#4b5563'
            }}>
              Playlist ({musicTracks.length} songs)
            </h5>
            {musicTracks.slice(0, 3).map((track, index) => (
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
            {musicTracks.length > 3 && (
              <div style={{
                textAlign: 'center',
                fontSize: '0.8rem',
                color: darkMode ? '#9ca3af' : '#6b7280',
                fontStyle: 'italic',
                marginTop: '0.5rem'
              }}>
                +{musicTracks.length - 3} more songs...
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin { 
          to { transform: rotate(360deg); } 
        }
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