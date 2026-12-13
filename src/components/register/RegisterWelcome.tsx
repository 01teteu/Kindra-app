import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Pause, Play } from 'lucide-react';
import './register-welcome.css';

const poster = '/assets/guardian/first-encounter-wave-poster.webp';
const videoSource = '/assets/guardian/first-encounter-wave.webm';

function hasTransparentCorner(video: HTMLVideoElement) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const context = canvas.getContext('2d');
  if (!context) return false;
  try {
    context.drawImage(video, 0, 0, 1, 1, 0, 0, 1, 1);
    return context.getImageData(0, 0, 1, 1).data[3] < 8;
  } catch {
    return false;
  }
}

export function RegisterWelcome({ onContinue }: { onContinue: () => void }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const [speechRevealed, setSpeechRevealed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [visible, setVisible] = useState(false);
  const [entered, setEntered] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const showMotion = ready && !reducedMotion && !failed;
  const animate = visible && !paused && showMotion;

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof IntersectionObserver === 'undefined') return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let intersecting = false;
    const update = () => {
      const inView = intersecting && !document.hidden;
      setReducedMotion(preference.matches);
      if (preference.matches) setSpeechRevealed(true);
      setVisible(inView);
      if (inView && !preference.matches) setEntered(true);
    };
    const observer = new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting;
      update();
    });
    observer.observe(stage);
    update();
    preference.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      preference.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let active = true;
    if (animate) {
      void video.play().catch((error: unknown) => {
        if (active && !(error instanceof DOMException && error.name === 'AbortError')) setFailed(true);
      });
    } else {
      video.pause();
    }
    return () => {
      active = false;
      video.pause();
    };
  }, [animate, entered]);

  return (
    <section className="register-welcome" aria-labelledby="welcome-title" data-speech-revealed={speechRevealed}>
      <div ref={stageRef} className="register-welcome-stage">
        <div className="register-welcome-guardian" aria-hidden="true">
          <img src={poster} width={494} height={788} alt="" fetchPriority="high" hidden={showMotion} />
          {entered && !failed && (
            <video ref={videoRef} id="first-encounter-video" src={videoSource} width={494} height={788}
              muted loop playsInline preload="auto" hidden={!showMotion}
              onLoadedData={(event) => {
                if (hasTransparentCorner(event.currentTarget)) setReady(true);
                else setFailed(true);
              }}
              onError={() => setFailed(true)} />
          )}
        </div>
        {showMotion && (
          <button type="button" className="welcome-motion-toggle" aria-controls="first-encounter-video"
            aria-label={paused ? 'Retomar animação do Kindra' : 'Pausar animação do Kindra'}
            onClick={() => {
              setSpeechRevealed(true);
              setPaused(value => !value);
            }}>
            {paused ? <Play size={17} aria-hidden="true" /> : <Pause size={17} aria-hidden="true" />}
          </button>
        )}
      </div>
      <div className="welcome-conversation">
        <div className="welcome-speech">
          <h1 id="welcome-title"><span>Oi,</span>{' '}<span>eu sou o Kindra.</span></h1>
          <p><span>Vou te acompanhar</span>{' '}<span>nessa jornada.</span></p>
          <p><span>Vamos começar?</span></p>
        </div>
        <div className="welcome-continuation">
          <button type="button" className="register-welcome-cta" onClick={onContinue}>
            Prosseguir <ArrowRight size={19} aria-hidden="true" />
          </button>
          <p className="register-welcome-login">Já tem uma conta? <Link to="/login">Fazer login</Link></p>
        </div>
      </div>
    </section>
  );
}
