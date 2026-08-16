import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Download, Share2, Copy, Check, QrCode as QrIcon, Sparkles } from 'lucide-react';

export default function QRCodeDownloader({ onShowToast }) {
  const canvasRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const [invitationUrl, setInvitationUrl] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    // Current URL with ?play=1 so guests opening the link launch auto-play & fullscreen
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://invitation.app';
    const currentUrl = `${origin}/?play=1`;
    setInvitationUrl(currentUrl);
    generateQRCode(currentUrl);
  }, []);

  const generateQRCode = async (text) => {
    if (!canvasRef.current) return;
    try {
      await QRCode.toCanvas(canvasRef.current, text, {
        width: 220,
        margin: 1,
        color: {
          dark: '#0f172a',
          light: '#ffffff'
        },
        errorCorrectionLevel: 'H'
      });
    } catch (err) {
      console.error("QR generation failed:", err);
    }
  };

  const downloadStandardQR = async () => {
    setIsGenerating(true);
    try {
      // Create high-resolution offscreen canvas
      const exportCanvas = document.createElement('canvas');
      await QRCode.toCanvas(exportCanvas, invitationUrl, {
        width: 1024,
        margin: 2,
        color: {
          dark: '#0a0d14',
          light: '#ffffff'
        },
        errorCorrectionLevel: 'H'
      });

      const dataUrl = exportCanvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = 'invitation-qr-code.png';
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      if (onShowToast) onShowToast("QR Code downloaded successfully!");
    } catch (err) {
      console.error(err);
      if (onShowToast) onShowToast("Failed to download QR code.");
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadFramedCardQR = async () => {
    setIsGenerating(true);
    try {
      const cardWidth = 800;
      const cardHeight = 1100;
      const cardCanvas = document.createElement('canvas');
      cardCanvas.width = cardWidth;
      cardCanvas.height = cardHeight;
      const ctx = cardCanvas.getContext('2d');

      // Background
      ctx.fillStyle = '#0f131a';
      ctx.fillRect(0, 0, cardWidth, cardHeight);

      // Gold Border Frame
      ctx.strokeStyle = '#e2c069';
      ctx.lineWidth = 4;
      ctx.strokeRect(30, 30, cardWidth - 60, cardHeight - 60);

      // Inner thin border
      ctx.strokeStyle = 'rgba(226, 192, 105, 0.4)';
      ctx.lineWidth = 1;
      ctx.strokeRect(45, 45, cardWidth - 90, cardHeight - 90);

      // Top Title
      ctx.fillStyle = '#e2c069';
      ctx.font = '600 24px "Cinzel", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.letterSpacing = '6px';
      ctx.fillText('YOU ARE INVITED', cardWidth / 2, 120);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 30px "Cinzel", Georgia, serif';
      ctx.fillText("AYA'S 1ST BIRTHDAY & CHRISTENING", cardWidth / 2, 180);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Scan with your smartphone camera to watch the video', cardWidth / 2, 225);

      // Draw QR Code in Center
      const qrCanvas = document.createElement('canvas');
      await QRCode.toCanvas(qrCanvas, invitationUrl, {
        width: 460,
        margin: 2,
        color: {
          dark: '#0b0e14',
          light: '#ffffff'
        },
        errorCorrectionLevel: 'H'
      });

      // White background for QR code
      const qrX = (cardWidth - 480) / 2;
      const qrY = 280;
      ctx.fillStyle = '#ffffff';
      ctx.roundRect 
        ? ctx.roundRect(qrX - 10, qrY - 10, 500, 500, 24) 
        : ctx.fillRect(qrX - 10, qrY - 10, 500, 500);
      ctx.fill();

      ctx.drawImage(qrCanvas, qrX + 10, qrY + 10, 460, 460);

      // Bottom Footer text
      ctx.fillStyle = '#e2c069';
      ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('• SCAN & CELEBRATE WITH US •', cardWidth / 2, 850);

      ctx.fillStyle = '#64748b';
      ctx.font = '400 14px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Save or print this card for quick access', cardWidth / 2, 890);

      const dataUrl = cardCanvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = 'invitation-card-badge.png';
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      if (onShowToast) onShowToast("Invitation Badge Card downloaded!");
    } catch (err) {
      console.error(err);
      if (onShowToast) onShowToast("Failed to generate invitation card.");
    } finally {
      setIsGenerating(false);
    }
  };

  const copyLinkToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(invitationUrl);
      setCopied(true);
      if (onShowToast) onShowToast("Invitation link copied to clipboard!");
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error(err);
      if (onShowToast) onShowToast("Failed to copy link.");
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Aya's 1st Birthday and Christening",
          text: "You are cordially invited! Scan the QR code or tap the link to watch the video invitation.",
          url: invitationUrl,
        });
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error(err);
        }
      }
    } else {
      copyLinkToClipboard();
    }
  };

  return (
    <div className="qr-section">
      <div className="qr-card">
        <h2 className="qr-card-title">Invitation QR Code</h2>
        <p className="qr-card-description">
          Scan to open this video invitation instantly on any smartphone.
        </p>

        {/* QR Code Display Frame */}
        <div className="qr-frame">
          <div className="qr-canvas-container">
            <canvas ref={canvasRef} />
          </div>
          <span className="qr-caption">Scan to Watch</span>
        </div>

        {/* Action Buttons */}
        <div className="button-group">
          <button 
            className="btn-primary" 
            onClick={downloadStandardQR}
            disabled={isGenerating}
          >
            <Download size={18} />
            <span>Download QR Code (PNG)</span>
          </button>

          <button 
            className="btn-secondary" 
            onClick={downloadFramedCardQR}
            disabled={isGenerating}
          >
            <Sparkles size={16} color="var(--accent-gold)" />
            <span>Download Invitation Card Badge</span>
          </button>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', width: '100%' }}>
            <button className="btn-secondary" onClick={copyLinkToClipboard}>
              {copied ? <Check size={16} color="#22c55e" /> : <Copy size={16} />}
              <span>{copied ? 'Copied!' : 'Copy Link'}</span>
            </button>

            <button className="btn-secondary" onClick={handleShare}>
              <Share2 size={16} />
              <span>Share</span>
            </button>
          </div>
        </div>

        <div className="options-row">
          <span>High-Res 1024px PNG</span>
          <span className="option-badge">Ready for Print</span>
        </div>
      </div>
    </div>
  );
}
