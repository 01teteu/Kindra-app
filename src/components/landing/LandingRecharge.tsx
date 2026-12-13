import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

const videoSrc = '/assets/guardian/guardian-recharge-v1-hero.webm';
const posterSrc = '/assets/guardian/guardian-recharge-v1-hero-poster.webp';

function supportsAlpha(video: HTMLVideoElement) {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext('2d');
  if (!context) return false;

  // The export leaves this corner transparent in every frame.
  context.drawImage(video, 0, 0, 1, 1, 0, 0, 1, 1);
  return context.getImageData(0, 0, 1, 1).data[3] < 8;
}

export function LandingRecharge() {
  const visualRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const pausedByUser = useRef(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [visible, setVisible] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const showVideo = visible && !reducedMotion && !unavailable;

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const visual = visualRef.current;
    if (!visual) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(visual);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!showVideo) {
      setReady(false);
      setPlaying(false);
      return;
    }
    const video = videoRef.current;
    return () => {
      if (video && !video.isConnected) {
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
    };
  }, [showVideo]);

  async function start(video: HTMLVideoElement) {
    try {
      if (!supportsAlpha(video)) {
        setUnavailable(true);
        return;
      }
      if (!pausedByUser.current) await video.play();
      if (video.isConnected) setReady(true);
    } catch {
      if (video.isConnected) setUnavailable(true);
    }
  }

  async function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (!video.paused) {
      pausedByUser.current = true;
      video.pause();
      return;
    }
    try {
      await video.play();
      pausedByUser.current = false;
    } catch {
      if (video.isConnected) setUnavailable(true);
    }
  }

  return (
    <div ref={visualRef} className="hero-recharge">
      {(!showVideo || !ready) && (
        <img className="hero-recharge-poster" src={posterSrc} width={896} height={864} fetchPriority="high" alt="" />
      )}
      {showVideo && (
        <video
          ref={videoRef}
          id="hero-recharge-video"
          className="hero-recharge-video"
          style={ready ? undefined : { visibility: 'hidden' }}
          src={videoSrc}
          width={896}
          height={864}
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          onLoadedData={(event) => void start(event.currentTarget)}
          onError={() => setUnavailable(true)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
      )}
      {showVideo && ready && (
        <button type="button" className="hero-recharge-toggle" aria-controls="hero-recharge-video"
          onClick={() => void togglePlayback()}>
          {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
          {playing ? 'Pausar animação' : 'Reproduzir animação'}
        </button>
      )}
    </div>
  );
}
