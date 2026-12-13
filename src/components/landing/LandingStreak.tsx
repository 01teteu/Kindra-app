import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

const media = '/assets/streak/streak-ember';

export function LandingStreak() {
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [pausedByUser, setPausedByUser] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [visible, setVisible] = useState(false);
  const [entered, setEntered] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const showVideo = entered && !reducedMotion && !failed;
  const still = !reducedMotion && !failed && typeof IntersectionObserver !== 'undefined' ? 'start' : 'poster';

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => {
      const inView = entry.intersectionRatio >= 0.55;
      setVisible(inView);
      if (inView) setEntered(true);
    }, { threshold: 0.55 });
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!showVideo || !video) {
      setReady(false);
      return;
    }
    if (!visible || pausedByUser) {
      video.pause();
    } else if (ready) {
      void video.play().catch((error: unknown) => {
        if (video.isConnected && !(error instanceof DOMException && error.name === 'AbortError')) {
          setFailed(true);
        }
      });
    }
  }, [showVideo, visible, ready, pausedByUser]);

  function checkMedia(video: HTMLVideoElement) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const context = canvas.getContext('2d');
    try {
      if (!context) throw new Error('Canvas indisponível');
      context.drawImage(video, 0, 0, 1, 1, 0, 0, 1, 1);
      if (context.getImageData(0, 0, 1, 1).data[3] >= 8) throw new Error('Vídeo sem transparência');
      setReady(true);
    } catch {
      setFailed(true);
    }
  }

  return (
    <div className="landing-streak" ref={stageRef}>
      <div className="landing-streak-cards" aria-hidden="true">
        <div className="landing-streak-card"><span>Segunda</span></div>
        <div className="landing-streak-card"><span>Terça</span></div>
      </div>
      <div className="landing-streak-media" role="img" aria-label="Demonstração de constância em dois dias. Uma brasa passa da chama de segunda para acender a de terça.">
        {(!showVideo || !ready) && (
          <img src={`${media}-${still}.webp`} alt="" width={432} height={180} loading="lazy" />
        )}
        {showVideo && (
          <video
            ref={videoRef}
            id="landing-streak-video"
            src={`${media}-loop.webm`}
            width={432}
            height={180}
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden="true"
            style={ready ? undefined : { visibility: 'hidden' }}
            onLoadedData={(event) => checkMedia(event.currentTarget)}
            onError={() => setFailed(true)}
          />
        )}
      </div>
      {showVideo && ready && (
        <button type="button" className="landing-streak-playback" aria-controls="landing-streak-video"
          aria-label={pausedByUser ? 'Reproduzir demonstração de constância' : 'Pausar demonstração de constância'}
          onClick={() => setPausedByUser((paused) => !paused)}>
          {pausedByUser ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
        </button>
      )}
    </div>
  );
}
