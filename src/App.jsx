import React, { useState, useEffect } from 'react';
import PortraitVideoPlayer from './components/PortraitVideoPlayer';
import QRCodeDownloader from './components/QRCodeDownloader';
import { Sparkles, CheckCircle2, QrCode, ArrowLeft, Terminal, ExternalLink } from 'lucide-react';

export default function App() {
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [currentPath, setCurrentPath] = useState(
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (path) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
  };

  const showToast = (message) => {
    setToastMessage(message);
    setToastVisible(true);
    setTimeout(() => {
      setToastVisible(false);
    }, 3000);
  };

  const isQrPage = currentPath === '/qr' || currentPath === '/download' || currentPath.includes('qr=true');

  return (
    <div className="app-container">
      {/* Dynamic Header */}
      <header className="app-header">
        {isQrPage && (
          <div className="header-badge">
            <Sparkles size={13} />
            <span>Host Admin Tool</span>
          </div>
        )}
        <h1 className="header-title">
          {isQrPage ? 'Invitation QR Generator' : "Aya's 1st Birthday and Christening"}
        </h1>
        {isQrPage && (
          <p className="header-subtitle">
            Generate and download high-resolution QR codes to share this invitation with your guests.
          </p>
        )}
      </header>

      {/* Main Content Area */}
      <main className={isQrPage ? "main-content-single" : "main-content-centered"}>
        {isQrPage ? (
          <div className="qr-page-wrapper">
            <button 
              className="btn-back" 
              onClick={() => navigateTo('/')}
            >
              <ArrowLeft size={16} />
              <span>Back to Video Invitation Page</span>
            </button>
            <QRCodeDownloader onShowToast={showToast} />
          </div>
        ) : (
          <div className="guest-invitation-container">
            <PortraitVideoPlayer videoSrc="/invitation.mp4" />
          </div>
        )}
      </main>

      {/* Footer Navigation (Only shown on QR admin page) */}
      {isQrPage && (
        <footer className="app-footer">
          <p className="footer-note">
            Main Guest URL: <span className="highlight-url">{typeof window !== 'undefined' ? window.location.origin : ''}</span>
          </p>
        </footer>
      )}

      {/* Toast Notification */}
      <div className={`toast ${toastVisible ? 'toast-visible' : ''}`}>
        <CheckCircle2 size={18} color="#22c55e" />
        <span>{toastMessage}</span>
      </div>
    </div>
  );
}
