import { useEffect, useRef, useState } from 'react';

type GuardianScene = 'trophy' | 'flame' | 'last-rep';

const guardianMedia = {
  trophy: {
    videoSrc: '/assets/guardian/guardian-trophy-scene-v1.webm',
    posterSrc: '/assets/guardian/guardian-trophy-scene-v1-poster.webp',
    width: 720,
    height: 720,
  },
  flame: {
    videoSrc: '/assets/guardian/guardian-the-last-flame-v2-refino.webm',
    posterSrc: '/assets/guardian/guardian-the-last-flame-v2-refino.png',
    width: 720,
    height: 720,
  },
  'last-rep': {
    videoSrc: '/assets/guardian/guardian-the-last-rep-olhar-sereno.webm',
    posterSrc: '/assets/guardian/guardian-the-last-rep-olhar-sereno-poster.webp',
    width: 900,
    height: 600,
  },
} satisfies Record<GuardianScene, { videoSrc: string; posterSrc: string; width: number; height: number }>;

export function LandingContextGuardian({ scene }: { scene: GuardianScene }) {
  const { videoSrc, posterSrc, width, height } = guardianMedia[scene];
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [isVisible, setIsVisible] = useState(false);
  const [videoUnavailable, setVideoUnavailable] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setReducedMotion(preference.matches);
    updatePreference();
    preference.addEventListener('change', updatePreference);
    return () => preference.removeEventListener('change', updatePreference);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsVisible(entry.isIntersecting);
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let cancelled = false;
    video.play().catch(() => {
      if (!cancelled) setVideoUnavailable(true);
    });

    return () => {
      cancelled = true;
      video.pause();
      // Release media on removal without disrupting StrictMode's effect replay.
      if (!video.isConnected) {
        video.removeAttribute('src');
        video.load();
      }
    };
  }, [isVisible, reducedMotion, videoUnavailable]);

  return (
    <div ref={containerRef} className={`landing-context-guardian landing-context-guardian--${scene}`} aria-hidden="true">
      <img
        className="context-guardian-poster"
        src={posterSrc}
        width={width}
        height={height}
        loading="lazy"
        alt=""
      />
      {!reducedMotion && isVisible && !videoUnavailable && (
        <video
          ref={videoRef}
          className="context-guardian-video"
          src={videoSrc}
          poster={posterSrc}
          width={width}
          height={height}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          onError={() => setVideoUnavailable(true)}
        />
      )}
    </div>
  );
}
