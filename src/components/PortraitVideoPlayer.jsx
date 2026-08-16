import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize2, RotateCcw, Sparkles } from 'lucide-react';

export default function PortraitVideoPlayer({ videoSrc = '/invitation.mp4' }) {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState('0:00');
  const [duration, setDuration] = useState('0:00');
  const [showControls, setShowControls] = useState(true);
  const controlsTimeoutRef = useRef(null);

  const formatTime = (timeInSeconds) => {
    if (isNaN(timeInSeconds)) return '0:00';
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(err => {
        console.warn("Auto-play error:", err);
      });
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = (e) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setIsMuted(videoRef.current.muted);
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const current = videoRef.current.currentTime;
    const total = videoRef.current.duration;
    if (total > 0) {
      setProgress((current / total) * 100);
      setCurrentTime(formatTime(current));
    }
  };

  const handleLoadedMetadata = () => {
    if (!videoRef.current) return;
    setDuration(formatTime(videoRef.current.duration));
  };

  const handleSeek = (e) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    if (videoRef.current) {
      videoRef.current.currentTime = pos * videoRef.current.duration;
    }
  };

  const handleFullscreen = (e) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    if (videoRef.current.requestFullscreen) {
      videoRef.current.requestFullscreen();
    } else if (videoRef.current.webkitRequestFullscreen) {
      videoRef.current.webkitRequestFullscreen();
    }
  };

  const handleRestart = (e) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    videoRef.current.currentTime = 0;
    videoRef.current.play();
    setIsPlaying(true);
  };

  const handleUserActivity = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    if (isPlaying) {
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
      }, 2500);
    }
  };

  useEffect(() => {
    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="video-section">
      <div 
        className="video-frame-wrapper"
        onMouseMove={handleUserActivity}
        onTouchStart={handleUserActivity}
        onClick={togglePlay}
      >
        <video
          ref={videoRef}
          src={videoSrc}
          className="portrait-video"
          playsInline
          muted={isMuted}
          loop
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={() => setIsPlaying(false)}
        />

        {/* Video Overlay Controls */}
        <div className={`video-overlay ${!showControls && isPlaying ? 'overlay-hidden' : ''}`}>
          {/* Top Bar */}
          <div className="video-top-bar">
            <div className="video-pill">
              <span className="live-dot" />
              <span>Portrait Invitation</span>
            </div>
            <button 
              className="icon-btn" 
              onClick={toggleMute}
              title={isMuted ? "Unmute" : "Mute"}
              aria-label="Toggle Sound"
            >
              {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
          </div>

          {/* Center Play/Pause button if paused or clicked */}
          {!isPlaying && (
            <button 
              className="video-center-btn" 
              onClick={(e) => {
                e.stopPropagation();
                togglePlay();
              }}
              aria-label="Play Video"
            >
              <Play size={28} style={{ marginLeft: '4px' }} fill="#0b0d11" />
            </button>
          )}

          {/* Bottom Bar Controls */}
          <div className="video-bottom-bar" onClick={(e) => e.stopPropagation()}>
            <div className="video-progress-container" onClick={handleSeek}>
              <div className="video-progress-bar" style={{ width: `${progress}%` }} />
            </div>

            <div className="video-control-row">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <button className="icon-btn" onClick={togglePlay} aria-label={isPlaying ? "Pause" : "Play"}>
                  {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                </button>
                <button className="icon-btn" onClick={handleRestart} title="Restart" aria-label="Restart Video">
                  <RotateCcw size={16} />
                </button>
                <span style={{ fontSize: '0.75rem', color: '#cbd5e1', marginLeft: '0.25rem' }}>
                  {currentTime} / {duration}
                </span>
              </div>

              <button className="icon-btn" onClick={handleFullscreen} title="Fullscreen" aria-label="Fullscreen">
                <Maximize2 size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
