import React, { useState } from 'react'
import Header from './components/Header'
import SettingsPanel from './components/SettingsPanel'
import TabNavigation from './components/TabNavigation'
import UploadTab from './components/UploadTab'
import RealTimeTab from './components/RealTimeTab'
import HistoryTab from './components/HistoryTab'
import Footer from './components/Footer'
import MusicPlayer from './components/MusicPlayer'

function App() {
  const [selectedFile, setSelectedFile] = useState(null)
  const [uploadType, setUploadType] = useState('image')
  const [emotionResult, setEmotionResult] = useState(null)
  const [uploadMessage, setUploadMessage] = useState('')
  const [detectionHistory, setDetectionHistory] = useState([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [confidence, setConfidence] = useState(0.5)
  const [activeTab, setActiveTab] = useState('upload')
  const [language, setLanguage] = useState('english')
  
  // Music player states
  const [musicTracks, setMusicTracks] = useState([])
  const [showMusicPlayer, setShowMusicPlayer] = useState(false)
  const [currentEmotion, setCurrentEmotion] = useState('')

  return (
    <div style={{
      minHeight: '100vh',
      background: darkMode 
        ? '#111827' 
        : 'linear-gradient(135deg, #dbeafe 0%, #e0e7ff 100%)',
      color: darkMode ? '#f9fafb' : '#111827',
      transition: 'all 0.3s ease'
    }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '24px' }}>
        <Header darkMode={darkMode} setDarkMode={setDarkMode} showSettings={showSettings} setShowSettings={setShowSettings} />
        {showSettings && <SettingsPanel darkMode={darkMode} confidence={confidence} setConfidence={setConfidence} />}
        <TabNavigation activeTab={activeTab} setActiveTab={setActiveTab} darkMode={darkMode} />
        {activeTab === 'upload' && (
          <UploadTab
            darkMode={darkMode}
            uploadType={uploadType}
            setUploadType={setUploadType}
            selectedFile={selectedFile}
            setSelectedFile={setSelectedFile}
            emotionResult={emotionResult}
            setEmotionResult={setEmotionResult}
            uploadMessage={uploadMessage}
            setUploadMessage={setUploadMessage}
            isProcessing={isProcessing}
            setIsProcessing={setIsProcessing}
            detectionHistory={detectionHistory}
            setDetectionHistory={setDetectionHistory}
            confidence={confidence}
            language={language}
            setLanguage={setLanguage}
            // Music player props
            musicTracks={musicTracks}
            setMusicTracks={setMusicTracks}
            showMusicPlayer={showMusicPlayer}
            setShowMusicPlayer={setShowMusicPlayer}
            currentEmotion={currentEmotion}
            setCurrentEmotion={setCurrentEmotion}
          />
        )}
        {activeTab === 'realtime' && (
          <RealTimeTab
            darkMode={darkMode}
            confidence={confidence}
            emotionResult={emotionResult}
            setEmotionResult={setEmotionResult}
            // Music player props for real-time tab
            musicTracks={musicTracks}
            setMusicTracks={setMusicTracks}
            showMusicPlayer={showMusicPlayer}
            setShowMusicPlayer={setShowMusicPlayer}
            currentEmotion={currentEmotion}
            setCurrentEmotion={setCurrentEmotion}
            language={language}
            setLanguage={setLanguage}
          />
        )}
        {activeTab === 'history' && (
          <HistoryTab
            darkMode={darkMode}
            detectionHistory={detectionHistory}
            clearHistory={() => setDetectionHistory([])}
          />
        )}
      </div>
      <Footer />
      
      {/* Music Player Component - Shows when music is available */}
      <MusicPlayer
        darkMode={darkMode}
        tracks={musicTracks}
        emotion={currentEmotion}
        language={language}
        isVisible={showMusicPlayer}
        onClose={() => setShowMusicPlayer(false)}
      />
      
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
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
        button:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }
        button:active {
          transform: translateY(0);
        }
        input[type="range"]::-webkit-slider-thumb {
          appearance: none;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #8b5cf6;
          cursor: pointer;
        }
        input[type="range"]::-moz-range-thumb {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #8b5cf6;
          cursor: pointer;
          border: none;
        }
      `}</style>
    </div>
  )
}

export default App