import React, { useState } from 'react'
import { Github, Twitter, Mail, Youtube, Facebook, Instagram, Phone, Users, X } from 'lucide-react'

export default function Footer({ darkMode = false }) {
  const [hoveredLink, setHoveredLink] = useState(null)
  const [hoveredNav, setHoveredNav] = useState(null)
  const [activeModal, setActiveModal] = useState(null)

  // Modern gradient background
  const footerStyle = {
    marginTop: '0',
    padding: '0',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: '#ffffff',
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    position: 'relative',
    overflow: 'hidden'
  }

  const mainSectionStyle = {
    padding: '40px 20px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '25px',
    maxWidth: '1200px',
    margin: '0 auto',
    position: 'relative',
    zIndex: 2
  }

  // Modern brand title with subtle effects
  const brandTitleStyle = {
    fontSize: '32px',
    fontWeight: '800',
    background: 'linear-gradient(45deg, #fff, #e0e0e0)',
    backgroundClip: 'text',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    marginBottom: '8px',
    textAlign: 'center',
    letterSpacing: '-0.5px'
  }

  const brandSubtitleStyle = {
    fontSize: '16px',
    color: 'rgba(255, 255, 255, 0.85)',
    fontWeight: '300',
    textAlign: 'center',
    marginBottom: '15px',
    letterSpacing: '0.5px'
  }

  const socialContainerStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '18px',
    flexWrap: 'wrap',
    justifyContent: 'center'
  }

  // Modern social icons with circular background
  const getSocialIconStyle = (linkType) => ({
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    transform: hoveredLink === linkType ? 'translateY(-5px) scale(1.1)' : 'none',
    background: hoveredLink === linkType ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.1)',
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.1)'
  })

  const navigationStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    flexWrap: 'wrap',
    justifyContent: 'center'
  }

  // Modern nav items with glassmorphism effect
  const getNavItemStyle = (navItem) => ({
    color: hoveredNav === navItem ? '#fff' : 'rgba(255, 255, 255, 0.9)',
    fontSize: '15px',
    fontWeight: '500',
    textDecoration: 'none',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    padding: '10px 20px',
    borderRadius: '12px',
    background: hoveredNav === navItem ? 'rgba(255, 255, 255, 0.15)' : 'rgba(255, 255, 255, 0.05)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    letterSpacing: '0.3px'
  })

  const copyrightSectionStyle = {
    padding: '20px',
    borderTop: '1px solid rgba(255, 255, 255, 0.1)',
    background: 'rgba(0, 0, 0, 0.1)',
    textAlign: 'center',
    position: 'relative',
    zIndex: 2
  }

  const copyrightTextStyle = {
    fontSize: '14px',
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '400'
  }

  const modalOverlayStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0, 0, 0, 0.7)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '20px',
    backdropFilter: 'blur(5px)'
  }

  const modalContentStyle = {
    background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(245, 245, 245, 0.95) 100%)',
    borderRadius: '20px',
    padding: '35px',
    maxWidth: '500px',
    width: '100%',
    maxHeight: '80vh',
    overflow: 'auto',
    position: 'relative',
    color: '#333',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    border: '1px solid rgba(255, 255, 255, 0.2)'
  }

  const closeButtonStyle = {
    position: 'absolute',
    top: '15px',
    right: '15px',
    background: 'rgba(0, 0, 0, 0.05)',
    border: 'none',
    borderRadius: '50%',
    width: '36px',
    height: '36px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    color: '#333',
    transition: 'all 0.2s ease'
  }

  const modalTitleStyle = {
    fontSize: '26px',
    fontWeight: '700',
    marginBottom: '25px',
    textAlign: 'center',
    background: 'linear-gradient(45deg, #667eea, #764ba2)',
    backgroundClip: 'text',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent'
  }

  const contactItemStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    padding: '16px',
    background: 'rgba(102, 126, 234, 0.1)',
    borderRadius: '14px',
    marginBottom: '15px',
    transition: 'all 0.2s ease'
  }

  // Background pattern for modern look
  const BackgroundPattern = () => (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      opacity: 0.05,
      backgroundImage: `radial-gradient(circle at 25px 25px, rgba(255, 255, 255, 0.8) 2px, transparent 0%),
                        radial-gradient(circle at 75px 75px, rgba(255, 255, 255, 0.6) 2px, transparent 0%)`,
      backgroundSize: '100px 100px'
    }} />
  )

  const navItems = [
    { name: 'Home', href: '#' },
    { name: 'About', action: 'about' },
    { name: 'Contact', action: 'contact' },
    { name: 'Team', action: 'team' }
  ]

  const socialLinks = [
    { name: 'facebook', icon: Facebook, href: 'https://facebook.com' },
    { name: 'instagram', icon: Instagram, href: 'https://instagram.com' },
    { name: 'twitter', icon: Twitter, href: 'https://twitter.com' },
    { name: 'github', icon: Github, href: 'https://github.com' },
    { name: 'youtube', icon: Youtube, href: 'https://youtube.com' }
  ]

  const teamMembers = [
    { name: 'Abhilash kr', role: 'Lead AI Architect' },
    { name: 'Ambrin RK', role: 'Machine Learning Engineer' },
    { name: 'Ashish JHA', role: 'AI Research Scientist' },
    { name: 'Sai Sanjana', role: 'Data Science Lead' }
  ]

  const handleNavClick = (item) => {
    if (item.action) {
      setActiveModal(item.action)
    } else if (item.href) {
      window.open(item.href, '_blank')
    }
  }

  const handleSocialClick = (href) => {
    window.open(href, '_blank', 'noopener,noreferrer')
  }

  const closeModal = () => {
    setActiveModal(null)
  }

  const renderModal = () => {
    if (!activeModal) return null

    return (
      <div style={modalOverlayStyle} onClick={closeModal}>
        <div style={modalContentStyle} onClick={e => e.stopPropagation()}>
          <button style={closeButtonStyle} onClick={closeModal} onMouseOver={(e) => e.target.style.background = 'rgba(0, 0, 0, 0.1)'} onMouseOut={(e) => e.target.style.background = 'rgba(0, 0, 0, 0.05)'}>
            <X size={18} />
          </button>
          {activeModal === 'team' && (
            <>
              <h2 style={modalTitleStyle}>Our Team</h2>
              {teamMembers.map((member, index) => (
                <div key={index} style={contactItemStyle} onMouseOver={(e) => e.target.style.background = 'rgba(102, 126, 234, 0.15)'} onMouseOut={(e) => e.target.style.background = 'rgba(102, 126, 234, 0.1)'}>
                  <Users size={22} color="#667eea" />
                  <div>
                    <div style={{ fontWeight: '600', color: '#333' }}>{member.name}</div>
                    <div style={{ fontSize: '14px', opacity: 0.8, color: '#555' }}>{member.role}</div>
                  </div>
                </div>
              ))}
            </>
          )}
          {activeModal === 'about' && (
            <>
              <h2 style={modalTitleStyle}>About EMOTION AI</h2>
              <p style={{ lineHeight: '1.6', marginBottom: '15px', color: '#444' }}>
                We are passionate CSE (AI) Engineers dedicated to revolutionizing the world through artificial intelligence.
              </p>
              <p style={{ lineHeight: '1.6', color: '#444' }}>
                Our mission is to inspire humanity with groundbreaking creativity, innovation, and transformative AI solutions that reshape the future.
              </p>
            </>
          )}
          {activeModal === 'contact' && (
            <>
              <h2 style={modalTitleStyle}>Contact Us</h2>
              <div style={contactItemStyle} onMouseOver={(e) => e.target.style.background = 'rgba(102, 126, 234, 0.15)'} onMouseOut={(e) => e.target.style.background = 'rgba(102, 126, 234, 0.1)'}>
                <Phone size={22} color="#667eea" />
                <div>
                  <div style={{ fontWeight: '600', color: '#333' }}>Phone</div>
                  <div style={{ color: '#555' }}>8217087871</div>
                </div>
              </div>
              <div style={contactItemStyle} onMouseOver={(e) => e.target.style.background = 'rgba(102, 126, 234, 0.15)'} onMouseOut={(e) => e.target.style.background = 'rgba(102, 126, 234, 0.1)'}>
                <Mail size={22} color="#667eea" />
                <div>
                  <div style={{ fontWeight: '600', color: '#333' }}>Email</div>
                  <div style={{ color: '#555' }}>jhaashishkumar5432@gmail.com</div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    )
  }

  return (
    <>
      <footer style={footerStyle}>
        <BackgroundPattern />
        <div style={mainSectionStyle}>
          {/* Brand Section */}
          <div>
            <h1 style={brandTitleStyle}>EMOTION AI</h1>
            <p style={brandSubtitleStyle}>Inspiring the World Through AI</p>
          </div>

          {/* Social Icons */}
          <div style={socialContainerStyle}>
            {socialLinks.map((social) => {
              const IconComponent = social.icon
              return (
                <span
                  key={social.name}
                  style={getSocialIconStyle(social.name)}
                  onMouseEnter={() => setHoveredLink(social.name)}
                  onMouseLeave={() => setHoveredLink(null)}
                  onClick={() => handleSocialClick(social.href)}
                >
                  <IconComponent size={22} color="#FFFFFF" />
                </span>
              )
            })}
          </div>

          {/* Navigation */}
          <nav style={navigationStyle}>
            {navItems.map((item) => (
              <div
                key={item.name}
                style={getNavItemStyle(item.name)}
                onMouseEnter={() => setHoveredNav(item.name)}
                onMouseLeave={() => setHoveredNav(null)}
                onClick={() => handleNavClick(item)}
              >
                {item.name}
              </div>
            ))}
          </nav>
        </div>

        {/* Copyright Section */}
        <div style={copyrightSectionStyle}>
          <p style={copyrightTextStyle}>
            © {new Date().getFullYear()} EMOTION AI • All rights reserved
          </p>
        </div>
      </footer>

      {/* Modal */}
      {renderModal()}
    </>
  )
}