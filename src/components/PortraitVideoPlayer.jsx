import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize2, RotateCcw, Sparkles, ExternalLink } from 'lucide-react';

export default function PortraitVideoPlayer({ videoSrc = '/invitation.mp4' }) {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false); // Default to unmuted when clicked to play
  const [hasStarted, setHasStarted] = useState(false);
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

  const requestFullscreen = (element) => {
    const el = element || videoRef.current || containerRef.current;
    if (!el) return;

    try {
      if (el.requestFullscreen) {
        el.requestFullscreen().catch(err => {
          console.warn("Fullscreen request error:", err);
          if (videoRef.current && videoRef.current !== el && videoRef.current.requestFullscreen) {
            videoRef.current.requestFullscreen().catch(() => {});
          }
        });
      } else if (el.webkitRequestFullscreen) {
        el.webkitRequestFullscreen();
      } else if (el.webkitEnterFullscreen) {
        el.webkitEnterFullscreen();
      } else if (videoRef.current && videoRef.current.webkitEnterFullscreen) {
        videoRef.current.webkitEnterFullscreen();
      } else if (el.msRequestFullscreen) {
        el.msRequestFullscreen();
      }
    } catch (err) {
      console.warn("Fullscreen error:", err);
    }
  };

  const playAndFullscreen = (e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    if (!videoRef.current) return;

    setHasStarted(true);
    
    // Ensure sound is active on user click
    videoRef.current.muted = false;
    setIsMuted(false);

    // Trigger play
    const playPromise = videoRef.current.play();

    // Trigger fullscreen immediately in the user click event handler
    requestFullscreen(videoRef.current);

    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setIsPlaying(true);
        })
        .catch(err => {
          console.warn("Play error, trying fallback:", err);
          // If unmuted autoplay blocked, fallback to muted play + fullscreen
          videoRef.current.muted = true;
          setIsMuted(true);
          videoRef.current.play().then(() => {
            setIsPlaying(true);
            requestFullscreen(videoRef.current);
          }).catch(e => console.error("Play failed completely:", e));
        });
    }
  };

  const togglePlay = (e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    if (!videoRef.current) return;

    if (videoRef.current.paused) {
      playAndFullscreen(e);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = (e) => {
    if (e && e.stopPropagation) e.stopPropagation();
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
    if (e && e.stopPropagation) e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    if (videoRef.current) {
      videoRef.current.currentTime = pos * videoRef.current.duration;
    }
  };

  const handleFullscreenClick = (e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    requestFullscreen(videoRef.current);
  };

  const handleRestart = (e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    if (!videoRef.current) return;
    videoRef.current.currentTime = 0;
    playAndFullscreen(e);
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

  // Auto check URL query params or auto-play on first click anywhere
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const shouldAutoPlay = urlParams.get('play') === '1' || urlParams.get('autoplay') === '1' || urlParams.get('open') === '1';

    if (shouldAutoPlay) {
      // Try playing immediately if browser permits, or listen for first interaction
      const handleFirstInteraction = () => {
        playAndFullscreen();
        window.removeEventListener('click', handleFirstInteraction);
        window.removeEventListener('touchstart', handleFirstInteraction);
      };
      
      window.addEventListener('click', handleFirstInteraction, { once: true });
      window.addEventListener('touchstart', handleFirstInteraction, { once: true });

      return () => {
        window.removeEventListener('click', handleFirstInteraction);
        window.removeEventListener('touchstart', handleFirstInteraction);
      };
    }
  }, []);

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
        ref={containerRef}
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
              <span>Aya's 1st Birthday & Christening</span>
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

          {/* Center Play/Pause button if paused */}
          {!isPlaying && (
            <button 
              className="video-center-btn" 
              onClick={playAndFullscreen}
              aria-label="Play Video Fullscreen"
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

              <button className="icon-btn" onClick={handleFullscreenClick} title="Fullscreen" aria-label="Fullscreen">
                <Maximize2 size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

