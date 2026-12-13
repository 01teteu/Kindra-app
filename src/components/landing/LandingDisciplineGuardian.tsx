import { useEffect, useRef, useState } from 'react';

const disciplineVideo = '/assets/guardian/guardian-deep-meditation-v5-1.webm';
const disciplinePoster = '/assets/guardian/guardian-deep-meditation-v5-1.webp';

export function LandingDisciplineGuardian() {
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
    <div ref={containerRef} className="landing-discipline-guardian" aria-hidden="true">
      <img
        className="discipline-poster"
        src={disciplinePoster}
        width={960}
        height={1080}
        loading="lazy"
        alt=""
      />
      {!reducedMotion && isVisible && !videoUnavailable && (
        <video
          ref={videoRef}
          className="discipline-video"
          src={disciplineVideo}
          poster={disciplinePoster}
          width={960}
          height={1080}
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
