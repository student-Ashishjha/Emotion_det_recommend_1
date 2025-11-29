import React, { useRef, useEffect, useState, useCallback } from 'react'
import { Play, Square, Upload, Music, Camera, FileImage, Film, MapPin } from 'lucide-react'

export default function EmotionDetectionApp() {
  const [darkMode, setDarkMode] = useState(true)
  const [activeTab, setActiveTab] = useState('realtime')
  const [confidence, setConfidence] = useState(0.5)
  const [recommendationType, setRecommendationType] = useState('music')
  const [musicLanguage, setMusicLanguage] = useState('english')
  const [userLocation, setUserLocation] = useState(null)

  // Real-time states
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const overlayCanvasRef = useRef(null)
  const ws = useRef(null)
  const [capturing, setCapturing] = useState(false)
  const [realtimeResult, setRealtimeResult] = useState(null)
  const [videoReady, setVideoReady] = useState(false)
  const previousResults = useRef([])
  const [recommendations, setRecommendations] = useState([])
  const [loadingRecs, setLoadingRecs] = useState(false)

  // Upload states
  const [uploadedImage, setUploadedImage] = useState(null)
  const [uploadResult, setUploadResult] = useState(null)
  const [uploadRecommendations, setUploadRecommendations] = useState([])
  const [processing, setProcessing] = useState(false)

  // Lock/re-fetch logic
  const [lastEmotion, setLastEmotion] = useState(null)
  const recommendationLockUntilRef = useRef(0) // timestamp ms until which we DO NOT refresh (gives user time)
  const SELECTION_TIMEOUT_SECONDS = 20 // user gets 20 seconds to choose
  const [nowTicker, setNowTicker] = useState(Date.now()) // drives countdown UI

  // Track recent recommended ids per type to avoid repeats
  const recentIdsRef = useRef({
    music: [],
    movies: [],
    places: []
  })
  const MAX_RECENT_IDS = 50

  const cardStyle = {
    background: darkMode ? 'rgba(31, 41, 55, 0.8)' : 'rgba(255, 255, 255, 0.9)',
    backdropFilter: 'blur(10px)',
    border: darkMode ? '1px solid #374151' : '1px solid rgba(229, 231, 235, 0.5)',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: darkMode ? '0 8px 32px rgba(0,0,0,0.3)' : '0 8px 32px rgba(0,0,0,0.1)'
  }

  const buttonPrimary = {
    background: 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    padding: '12px 24px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    transition: 'all 0.2s ease'
  }

  const getEmotionColor = useCallback((emotion) => {
    const colors = {
      happy: '#10b981',
      sad: '#3b82f6',
      angry: '#ef4444',
      surprise: '#a78bfa',
      fear: '#6b7280',
      disgust: '#84cc16',
      neutral: '#9ca3af'
    }
    return colors[emotion?.toLowerCase()] || '#9ca3af'
  }, [])

  // Get user location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          })
        },
        (error) => {
          console.error('Error getting location:', error)
        }
      )
    }
  }, [])

  // ticker for countdown UI
  useEffect(() => {
    const t = setInterval(() => setNowTicker(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])

  const smoothResults = useCallback((newResult) => {
    if (!newResult || !newResult.faces || newResult.faces.length === 0) return newResult

    previousResults.current.push(newResult)
    if (previousResults.current.length > 3) {
      previousResults.current.shift()
    }

    if (previousResults.current.length < 2) return newResult

    const smoothedFaces = newResult.faces.map((currentFace, index) => {
      const relevantResults = previousResults.current.filter(result =>
        result.faces && result.faces[index]
      )

      if (relevantResults.length < 2) return currentFace

      const avgX = relevantResults.reduce((sum, result) =>
        sum + (result.faces[index].box?.x || 0), 0) / relevantResults.length
      const avgY = relevantResults.reduce((sum, result) =>
        sum + (result.faces[index].box?.y || 0), 0) / relevantResults.length
      const avgW = relevantResults.reduce((sum, result) =>
        sum + (result.faces[index].box?.w || 0), 0) / relevantResults.length
      const avgH = relevantResults.reduce((sum, result) =>
        sum + (result.faces[index].box?.h || 0), 0) / relevantResults.length

      return {
        ...currentFace,
        box: {
          x: Math.round(avgX),
          y: Math.round(avgY),
          w: Math.round(avgW),
          h: Math.round(avgH)
        }
      }
    })

    return { ...newResult, faces: smoothedFaces }
  }, [])

  const drawDetections = useCallback(() => {
    if (!overlayCanvasRef.current || !videoRef.current || !realtimeResult) return

    const canvas = overlayCanvasRef.current
    const ctx = canvas.getContext('2d')
    const video = videoRef.current

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    if (!realtimeResult.faces || realtimeResult.faces.length === 0) return

    const scaleX = canvas.width / video.videoWidth
    const scaleY = canvas.height / video.videoHeight

    realtimeResult.faces.forEach((face) => {
      if (face.confidence < confidence) return

      const box = face.box || { x: 0, y: 0, w: 0, h: 0 }
      const x = box.x * scaleX
      const y = box.y * scaleY
      const width = box.w * scaleX
      const height = box.h * scaleY
      const color = getEmotionColor(face.emotion)

      ctx.shadowColor = 'rgba(0, 0, 0, 0.5)'
      ctx.shadowBlur = 8
      ctx.strokeStyle = color
      ctx.lineWidth = 4
      ctx.strokeRect(x, y, width, height)

      ctx.shadowColor = 'transparent'
      ctx.shadowBlur = 0
      ctx.font = 'bold 18px Arial'
      const text = `${face.emotion} ${(face.confidence * 100).toFixed(0)}%`
      const textMetrics = ctx.measureText(text)
      const textWidth = textMetrics.width
      const textHeight = 24
      const labelY = y > textHeight + 10 ? y - 8 : y + height + textHeight + 5

      ctx.fillStyle = color
      ctx.fillRect(x, labelY - textHeight, textWidth + 16, textHeight + 6)
      ctx.fillStyle = '#ffffff'
      ctx.fillText(text, x + 8, labelY - 6)
    })
  }, [realtimeResult, confidence, getEmotionColor])

  /**
   * Fetch recommendations from backend.
   * - emotion: string
   * - type: 'music'|'movies'|'places'
   * - isRealtime: whether this call is for realtime UI (controls setRecommendations) or upload UI
   * - options.ignoreLock: if true, bypass lock (used when user actively changes type)
   */
  const fetchRecommendations = async (emotion, type, isRealtime = true, options = { ignoreLock: false }) => {
    // If we are in lock period and ignoreLock is false, skip
    const now = Date.now()
    if (!options.ignoreLock && now < recommendationLockUntilRef.current) {
      // still locked, do nothing
      return []
    }

    if (isRealtime) setLoadingRecs(true)

    try {
      const requestBody = {
        emotion: emotion.toLowerCase(),
        type: type,
        offset: Math.floor(Math.random() * 20),
        page: Math.floor(Math.random() * 3) + 1
      }

      if (type === 'music') {
        requestBody.language = musicLanguage
      }

      if (type === 'places' && userLocation) {
        requestBody.latitude = userLocation.latitude
        requestBody.longitude = userLocation.longitude
      } else if (type === 'places' && !userLocation) {
        // no location -> return empty
        return []
      }

      const response = await fetch('http://127.0.0.1:8000/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      })

      if (!response.ok) {
        console.error('Recommend API returned error', response.status)
        return []
      }

      const data = await response.json()
      const items = data.items || []

      // deduplicate against recent recommendations for this type
      const typeKey = type
      const recentIds = recentIdsRef.current[typeKey] || []

      // helper to obtain stable id per item
      const getId = (it) => {
        if (!it) return null
        if (typeKey === 'places') return it.place_id || it.id || JSON.stringify(it)
        return it.id || it.trackId || JSON.stringify(it)
      }

      const filtered = items.filter(it => {
        const id = getId(it)
        return id && !recentIds.includes(id)
      })

      // choose top 3 from filtered if possible, else allow repeats from original items
      let chosen = []
      if (filtered.length >= 3) {
        // randomize and take 3
        chosen = filtered.sort(() => 0.5 - Math.random()).slice(0, 3)
      } else {
        // take from original items but try to prefer filtered first
        chosen = filtered.concat(items.filter(it => !filtered.includes(it))).slice(0, 3)
      }

      // update recentIdsRef
      const newIds = recentIds.slice()
      chosen.forEach(it => {
        const id = getId(it)
        if (id) newIds.push(id)
      })
      // keep only last MAX_RECENT_IDS
      while (newIds.length > MAX_RECENT_IDS) newIds.shift()
      recentIdsRef.current[typeKey] = newIds

      // set recommendations to appropriate state
      if (isRealtime) {
        setRecommendations(chosen)
      } else {
        setUploadRecommendations(chosen)
      }

      // set lock so user gets time to select (unless ignoreLock requested)
      recommendationLockUntilRef.current = Date.now() + SELECTION_TIMEOUT_SECONDS * 1000

      return chosen
    } catch (error) {
      console.error('Error fetching recommendations:', error)
      return []
    } finally {
      if (isRealtime) setLoadingRecs(false)
    }
  }

  useEffect(() => {
    if (capturing && activeTab === 'realtime') {
      ws.current = new WebSocket('ws://127.0.0.1:8000/ws/capture')

      ws.current.onopen = () => {
        console.log('WebSocket connected')
        previousResults.current = []
      }

      ws.current.onmessage = async (event) => {
        try {
          const data = JSON.parse(event.data)
          const smoothed = smoothResults(data)
          setRealtimeResult(smoothed)

          if (smoothed.faces && smoothed.faces.length > 0) {
            const bestFace = smoothed.faces.reduce((prev, current) =>
              (prev.confidence > current.confidence) ? prev : current
            )

            const currentEmotion = bestFace.emotion

            // If emotion changed AND confidence threshold met AND we're not inside the lock
            const now = Date.now()
            const insideLock = now < recommendationLockUntilRef.current

            if (currentEmotion && bestFace.confidence > 0.6 && currentEmotion !== lastEmotion && !insideLock) {
              setLastEmotion(currentEmotion)
              // fetch recommendations and set lock inside fetchRecommendations
              await fetchRecommendations(currentEmotion, recommendationType, true)
            }
          }
        } catch (e) {
          console.error('WebSocket message error:', e)
        }
      }

      ws.current.onclose = () => console.log('WebSocket disconnected')
      ws.current.onerror = (error) => console.error('WebSocket error:', error)

      return () => {
        if (ws.current) ws.current.close()
      }
    }
  }, [capturing, activeTab, smoothResults, recommendationType, musicLanguage, lastEmotion, userLocation])

  // If user actively changes recommendation type, fetch immediately (ignore lock).
  useEffect(() => {
    if (lastEmotion) {
      fetchRecommendations(lastEmotion, recommendationType, true, { ignoreLock: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recommendationType, musicLanguage]) // musicLanguage change should also update music recommendations

  useEffect(() => {
    if (videoReady && activeTab === 'realtime') {
      drawDetections()
    }
  }, [realtimeResult, videoReady, activeTab, drawDetections])

  useEffect(() => {
    if (videoRef.current && overlayCanvasRef.current && videoReady) {
      const video = videoRef.current
      const canvas = overlayCanvasRef.current
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
    }
  }, [videoReady])

  const startCapture = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' }
      })

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
        setCapturing(true)
        setVideoReady(true)
      }
    } catch (error) {
      console.error('Camera access error:', error)
      alert('Unable to access camera. Please check permissions.')
    }
  }

  const stopCapture = () => {
    setCapturing(false)
    setVideoReady(false)
    setRealtimeResult(null)
    setRecommendations([])
    previousResults.current = []
    setLastEmotion(null)
    recommendationLockUntilRef.current = 0

    if (videoRef.current?.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks()
      tracks.forEach(track => track.stop())
      videoRef.current.srcObject = null
    }

    if (ws.current) ws.current.close()
  }

  const captureFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current || !ws.current ||
      ws.current.readyState !== WebSocket.OPEN || !videoReady) return

    const video = videoRef.current
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    if (video.videoWidth === 0 || video.videoHeight === 0) return

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

    const dataUrl = canvas.toDataURL('image/jpeg', 0.85)
    ws.current.send(dataUrl)
  }, [videoReady])

  useEffect(() => {
    if (capturing && videoReady && activeTab === 'realtime') {
      const interval = setInterval(captureFrame, 250)
      return () => clearInterval(interval)
    }
  }, [capturing, videoReady, activeTab, captureFrame])

  const handleImageUpload = async (event) => {
    const file = event.target.files[0]
    if (!file) return

    setProcessing(true)
    setUploadedImage(URL.createObjectURL(file))

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch('http://127.0.0.1:8000/detect_emotion', {
        method: 'POST',
        body: formData
      })

      if (response.ok) {
        const result = await response.json()
        setUploadResult(result)

        if (result.faces && result.faces.length > 0) {
          const emotion = result.faces[0].emotion
          // For upload, we want immediate recommendations (ignore lock)
          await fetchRecommendations(emotion, recommendationType, false, { ignoreLock: true })
        }
      }
    } catch (error) {
      console.error('Upload error:', error)
      alert('Error processing image')
    } finally {
      setProcessing(false)
    }
  }

  const renderRecommendation = (item, type) => {
    if (type === 'music') {
      return (
        <div
          key={item.id}
          style={{
            ...cardStyle,
            padding: '16px',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
          onClick={() => window.open(item.external_url, '_blank')}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'translateX(4px)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'translateX(0)'}
        >
          {item.image && (
            <img src={item.image} alt={item.name} style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '8px', marginBottom: '12px' }} />
          )}
          <div style={{ color: darkMode ? '#fff' : '#1f2937', fontWeight: '600', fontSize: '16px', marginBottom: '4px' }}>{item.name}</div>
          <div style={{ color: darkMode ? '#9ca3af' : '#6b7280', fontSize: '14px' }}>{item.artist}</div>
        </div>
      )
    }

    if (type === 'movies') {
      return (
        <div key={item.id} style={{ ...cardStyle, padding: '16px' }}>
          {item.poster_path && (
            <img src={item.poster_path} alt={item.title} style={{ width: '100%', height: '300px', objectFit: 'cover', borderRadius: '8px', marginBottom: '12px' }} />
          )}
          <div style={{ color: darkMode ? '#fff' : '#1f2937', fontWeight: '600', fontSize: '16px', marginBottom: '8px' }}>{item.title}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <span style={{ color: '#fbbf24', fontSize: '14px' }}>⭐ {item.vote_average?.toFixed(1)}</span>
            <span style={{ color: darkMode ? '#9ca3af' : '#6b7280', fontSize: '14px' }}>{item.release_date}</span>
          </div>
          <div style={{ color: darkMode ? '#d1d5db' : '#4b5563', fontSize: '14px', lineHeight: '1.5' }}>
            {item.overview?.substring(0, 150)}...
          </div>
        </div>
      )
    }

    if (type === 'places') {
      return (
        <div key={item.place_id} style={{ ...cardStyle, padding: '16px' }}>
          {item.photo_url && (
            <img src={item.photo_url} alt={item.name} style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '8px', marginBottom: '12px' }} />
          )}
          <div style={{ color: darkMode ? '#fff' : '#1f2937', fontWeight: '600', fontSize: '16px', marginBottom: '8px' }}>{item.name}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            {item.rating > 0 && <span style={{ color: '#fbbf24', fontSize: '14px' }}>⭐ {item.rating.toFixed(1)}</span>}
          </div>
          <div style={{ color: darkMode ? '#9ca3af' : '#6b7280', fontSize: '14px' }}>{item.address}</div>
        </div>
      )
    }
  }

  const secondsRemaining = Math.max(0, Math.ceil((recommendationLockUntilRef.current - nowTicker) / 1000))

  return (
    <div style={{ minHeight: '100vh', background: darkMode ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '24px' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h1 style={{ fontSize: '48px', fontWeight: 'bold', color: '#fff', marginBottom: '8px' }}>🎭 Emotion Detection & Recommendations</h1>
          <p style={{ color: '#d1d5db', fontSize: '18px' }}>AI-powered emotion recognition with personalized recommendations</p>
        </div>

        <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
          <button onClick={() => setActiveTab('realtime')} style={{ ...buttonPrimary, background: activeTab === 'realtime' ? 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)' : darkMode ? '#374151' : '#e5e7eb', color: activeTab === 'realtime' ? '#fff' : darkMode ? '#9ca3af' : '#6b7280' }}>
            <Camera size={20} />
            Real-time Detection
          </button>
          <button onClick={() => setActiveTab('upload')} style={{ ...buttonPrimary, background: activeTab === 'upload' ? 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)' : darkMode ? '#374151' : '#e5e7eb', color: activeTab === 'upload' ? '#fff' : darkMode ? '#9ca3af' : '#6b7280' }}>
            <Upload size={20} />
            Upload Image
          </button>
        </div>

        <div style={{ ...cardStyle, marginBottom: '24px' }}>
          <div style={{ color: darkMode ? '#fff' : '#1f2937', fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>Select Recommendation Type:</div>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button onClick={() => setRecommendationType('music')} style={{ ...buttonPrimary, background: recommendationType === 'music' ? 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)' : darkMode ? '#374151' : '#e5e7eb', color: recommendationType === 'music' ? '#fff' : darkMode ? '#9ca3af' : '#6b7280' }}>
              <Music size={20} />
              Music
            </button>
            <button onClick={() => setRecommendationType('movies')} style={{ ...buttonPrimary, background: recommendationType === 'movies' ? 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)' : darkMode ? '#374151' : '#e5e7eb', color: recommendationType === 'movies' ? '#fff' : darkMode ? '#9ca3af' : '#6b7280' }}>
              <Film size={20} />
              Movies
            </button>
            <button onClick={() => setRecommendationType('places')} style={{ ...buttonPrimary, background: recommendationType === 'places' ? 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)' : darkMode ? '#374151' : '#e5e7eb', color: recommendationType === 'places' ? '#fff' : darkMode ? '#9ca3af' : '#6b7280' }} disabled={!userLocation}>
              <MapPin size={20} />
              Places {!userLocation && '(Enable Location)'}
            </button>
          </div>

          {recommendationType === 'music' && (
            <div style={{ marginTop: '16px' }}>
              <label style={{ color: darkMode ? '#d1d5db' : '#4b5563', fontSize: '14px', marginRight: '12px' }}>Music Language:</label>
              <select value={musicLanguage} onChange={(e) => setMusicLanguage(e.target.value)} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #374151', background: darkMode ? '#1f2937' : '#fff', color: darkMode ? '#fff' : '#1f2937', fontSize: '14px', cursor: 'pointer' }}>
                <option value="english">English</option>
                <option value="hindi">Hindi</option>
              </select>
            </div>
          )}
        </div>

        {activeTab === 'realtime' && (
          <div>
            <div style={{ ...cardStyle, marginBottom: '24px' }}>
              <h2 style={{ color: darkMode ? '#fff' : '#1f2937', fontSize: '24px', fontWeight: '600', marginBottom: '16px' }}>Live Camera Feed</h2>
              <div style={{ marginBottom: '16px' }}>
                {!capturing ? (
                  <button onClick={startCapture} style={buttonPrimary}>
                    <Play size={20} />
                    Start Camera
                  </button>
                ) : (
                  <button onClick={stopCapture} style={{ ...buttonPrimary, background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)' }}>
                    <Square size={20} />
                    Stop Camera
                  </button>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: window.innerWidth > 1024 ? '2fr 1fr' : '1fr', gap: '24px' }}>
                <div style={{ position: 'relative', borderRadius: '12px', overflow: 'hidden', background: '#000' }}>
                  <video ref={videoRef} style={{ width: '100%', height: 'auto', display: 'block' }} onLoadedMetadata={() => setVideoReady(true)} />
                  <canvas ref={overlayCanvasRef} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />
                  <canvas ref={canvasRef} style={{ display: 'none' }} />
                  {capturing && (!realtimeResult || !realtimeResult.faces || realtimeResult.faces.length === 0) && (
                    <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: '#fff', fontSize: '18px', fontWeight: '600', textAlign: 'center', background: 'rgba(0,0,0,0.7)', padding: '16px 24px', borderRadius: '8px' }}>
                      🔍 Looking for faces...
                    </div>
                  )}
                </div>

                <div>
                  {realtimeResult && realtimeResult.faces && realtimeResult.faces.length > 0 && (() => {
                    const bestFace = realtimeResult.faces.reduce((prev, current) => (prev.confidence > current.confidence) ? prev : current)
                    return (
                      <div>
                        <div style={{ ...cardStyle, marginBottom: '16px' }}>
                          <h3 style={{ color: darkMode ? '#fff' : '#1f2937', fontSize: '18px', fontWeight: '600', marginBottom: '12px' }}>Detected Emotion</h3>
                          <div style={{ fontSize: '36px', fontWeight: 'bold', color: getEmotionColor(bestFace.emotion), marginBottom: '8px' }}>{bestFace.emotion}</div>
                          <div style={{ color: darkMode ? '#9ca3af' : '#6b7280', fontSize: '14px' }}>Confidence: {(bestFace.confidence * 100).toFixed(1)}%</div>
                        </div>

                        {/* Showing countdown to next refresh so user has time to choose */}
                        {recommendationLockUntilRef.current > Date.now() && (
                          <div style={{ marginBottom: '12px', color: darkMode ? '#9ca3af' : '#6b7280' }}>
                            🔒 Recommendations locked for selection. Refresh in <strong>{secondsRemaining}s</strong>
                          </div>
                        )}

                        {recommendations.length > 0 && (
                          <div>
                            <h3 style={{ color: darkMode ? '#fff' : '#1f2937', fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>
                              Top {recommendationType === 'music' ? 'Songs' : recommendationType === 'movies' ? 'Movies' : 'Places'}
                            </h3>
                            <div style={{ display: 'grid', gap: '16px' }}>
                              {recommendations.map(item => renderRecommendation(item, recommendationType))}
                            </div>
                          </div>
                        )}

                        {loadingRecs && (
                          <div style={{ color: darkMode ? '#9ca3af' : '#6b7280', textAlign: 'center', padding: '24px' }}>Loading recommendations...</div>
                        )}
                      </div>
                    )
                  })()}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'upload' && (
          <div>
            <div style={{ ...cardStyle }}>
              <h2 style={{ color: darkMode ? '#fff' : '#1f2937', fontSize: '24px', fontWeight: '600', marginBottom: '16px' }}>Upload Image for Analysis</h2>
              <label style={buttonPrimary}>
                <FileImage size={20} />
                Choose Image
                <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
              </label>

              {processing && (
                <div style={{ marginTop: '24px', color: darkMode ? '#9ca3af' : '#6b7280', textAlign: 'center', padding: '24px' }}>Processing image...</div>
              )}

              {uploadedImage && !processing && (
                <div style={{ marginTop: '24px', display: 'grid', gridTemplateColumns: window.innerWidth > 1024 ? '2fr 1fr' : '1fr', gap: '24px' }}>
                  <div>
                    <img src={uploadedImage} alt="Uploaded" style={{ width: '100%', height: 'auto', borderRadius: '12px' }} />
                  </div>

                  <div>
                    {uploadResult && uploadResult.faces && uploadResult.faces.length > 0 && (
                      <>
                        <div style={{ ...cardStyle, marginBottom: '16px' }}>
                          <h3 style={{ color: darkMode ? '#fff' : '#1f2937', fontSize: '18px', fontWeight: '600', marginBottom: '12px' }}>Analysis Result</h3>
                          <div style={{ fontSize: '36px', fontWeight: 'bold', color: getEmotionColor(uploadResult.faces[0].emotion), marginBottom: '8px' }}>{uploadResult.faces[0].emotion}</div>
                          <div style={{ color: darkMode ? '#9ca3af' : '#6b7280', fontSize: '14px' }}>Confidence: {(uploadResult.faces[0].confidence * 100).toFixed(1)}%</div>
                        </div>

                        {uploadRecommendations.length > 0 && (
                          <div>
                            <h3 style={{ color: darkMode ? '#fff' : '#1f2937', fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>
                              Top {recommendationType === 'music' ? 'Songs' : recommendationType === 'movies' ? 'Movies' : 'Places'}
                            </h3>
                            <div style={{ display: 'grid', gap: '16px' }}>
                              {uploadRecommendations.map(item => renderRecommendation(item, recommendationType))}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
