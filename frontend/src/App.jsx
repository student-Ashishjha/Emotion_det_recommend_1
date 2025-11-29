import React, { useState } from "react";
import Header from "./components/Header";
import SettingsPanel from "./components/SettingsPanel";
import TabNavigation from "./components/TabNavigation";
import UploadTab from "./components/UploadTab";
import RealTimeTab from "./components/RealTimeTab";
import Footer from "./components/Footer";

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // page control: "upload" (home) | "realtime"
  const [activeTab, setActiveTab] = useState("upload");

  // confidence for detection
  const [confidence, setConfidence] = useState(0.5);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: darkMode ? "#0b1220" : "#f8fafc",
        color: darkMode ? "#f9fafb" : "#0f172a",
        transition: "all 0.3s ease",
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "24px" }}>
        
        {/* Top Header */}
        <Header
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          showSettings={showSettings}
          setShowSettings={setShowSettings}
        />

        {/* Settings Panel */}
        {showSettings && (
          <SettingsPanel
            darkMode={darkMode}
            confidence={confidence}
            setConfidence={setConfidence}
          />
        )}

        {/* New Catchy Navigation */}
        <TabNavigation
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          darkMode={darkMode}
        />

        {/* HOME / EMOTION ENGINE SCREEN */}
        {activeTab === "upload" && (
          <UploadTab
            darkMode={darkMode}
            setActiveTab={setActiveTab} // Start Detecting →
          />
        )}

        {/* REAL-TIME DETECTION SCREEN */}
        {activeTab === "realtime" && (
          <RealTimeTab
            darkMode={darkMode}
            confidence={confidence}
            setActiveTab={setActiveTab} // Back button support
          />
        )}
      </div>

      <Footer />
    </div>
  );
}

export default App;
