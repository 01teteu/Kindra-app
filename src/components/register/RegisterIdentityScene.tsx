import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

const poster = '/assets/guardian/identity-check-poster.webp';
const videoSource = '/assets/guardian/identity-check-v1-1.webm';

export function RegisterIdentityScene() {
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
  const playing = visible && showMotion && !paused;

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let intersecting = typeof IntersectionObserver === 'undefined';
    const update = () => {
      const inView = intersecting && !document.hidden;
      setReducedMotion(preference.matches);
      setVisible(inView);
      if (preference.matches) setSpeechRevealed(true);
      if (inView && !preference.matches) setEntered(true);
    };
    const observer = intersecting ? null : new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting;
      update();
    });
    observer?.observe(stage);
    update();
    preference.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer?.disconnect();
      preference.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let active = true;
    if (playing) {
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
  }, [playing, entered]);

  return (
    <div className="register-identity" data-speech-revealed={speechRevealed}>
      <div ref={stageRef} className="register-identity-stage">
        <div className="register-identity-guardian" aria-hidden="true">
          <img src={poster} width={512} height={768} alt="" hidden={showMotion} />
          {entered && !failed && (
            <video ref={videoRef} id="identity-check-video" src={videoSource}
              width={512} height={768} muted loop playsInline preload="auto" hidden={!showMotion}
              onLoadedData={({ currentTarget }) => {
                // Keep the poster where WebM plays without its alpha channel.
                const canvas = document.createElement('canvas');
                canvas.width = canvas.height = 1;
                const context = canvas.getContext('2d');
                try {
                  context?.drawImage(currentTarget, 0, 0, 1, 1, 0, 0, 1, 1);
                  if (context && context.getImageData(0, 0, 1, 1).data[3] < 8) setReady(true);
                  else setFailed(true);
                } catch {
                  setFailed(true);
                }
              }}
              onError={() => setFailed(true)} />
          )}
        </div>
        {showMotion && (
          <button type="button" className="register-identity-motion" aria-controls="identity-check-video"
            aria-label={paused ? 'Retomar animação do Kindra' : 'Pausar animação do Kindra'}
            onClick={() => {
              setSpeechRevealed(true);
              setPaused(value => !value);
            }}>
            {paused ? <Play size={17} aria-hidden="true" /> : <Pause size={17} aria-hidden="true" />}
          </button>
        )}
      </div>
      <div className="welcome-speech register-identity-speech">
        <h1><span>Antes de começarmos,</span>{' '}<span>vamos confirmar</span>{' '}<span>seu e-mail.</span></h1>
        <p><span>Assim, podemos</span>{' '}<span>manter sua conta</span>{' '}<span onAnimationEnd={() => setSpeechRevealed(true)}>segura!</span></p>
      </div>
    </div>
  );
}
