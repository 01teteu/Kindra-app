import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

const poster = '/assets/guardian/verify-email-messenger-poster.webp';
const codePortrait = '/assets/guardian/verify-email-code-guide.png';
const waitingVideo = '/assets/guardian/verify-email-messenger-v1-1.webm';
const finalStepVideo = '/assets/guardian/verify-email-final-step-v1.webm';

function hasAlpha(video: HTMLVideoElement) {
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

export function VerifyEmailMessenger({ confirmed, hasContext }: { confirmed: boolean; hasContext: boolean }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const [speechRevealed, setSpeechRevealed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [visible, setVisible] = useState(false);
  const [entered, setEntered] = useState(false);
  const [readySource, setReadySource] = useState<string>();
  const [failedSource, setFailedSource] = useState<string>();
  const videoSource = hasContext ? finalStepVideo : waitingVideo;
  const failed = failedSource === videoSource;
  const showVideo = readySource === videoSource && !reducedMotion && !failed;
  const playing = visible && showVideo && !paused;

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
    preference.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    update();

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
        if (active && !(error instanceof DOMException && error.name === 'AbortError')) setFailedSource(videoSource);
      });
    } else {
      video.pause();
    }
    return () => {
      active = false;
      video.pause();
    };
  }, [entered, playing, videoSource]);

  return (
    <div className="verify-messenger">
      <div ref={stageRef} className="verify-messenger-stage" data-playing={playing}>
        <div className="verify-messenger-portrait" aria-hidden="true">
          <img src={hasContext ? codePortrait : poster} width={512} height={768} alt="" hidden={showVideo} />
          {entered && !failed && (
            <video
              key={videoSource}
              ref={videoRef}
              id="verify-messenger-video"
              src={videoSource}
              width={512}
              height={768}
              muted
              loop
              playsInline
              preload="auto"
              hidden={!showVideo}
              onLoadedData={({ currentTarget }) => {
                if (hasAlpha(currentTarget)) setReadySource(videoSource);
                else setFailedSource(videoSource);
              }}
              onError={() => setFailedSource(videoSource)}
            />
          )}
        </div>
        {showVideo && (
          <button
            type="button"
            className="verify-messenger-motion"
            aria-controls="verify-messenger-video"
            aria-label={paused ? 'Retomar animação do Kindra' : 'Pausar animação do Kindra'}
            onClick={() => {
              setPaused(!paused);
              setSpeechRevealed(true);
            }}
          >
            {paused ? <Play size={17} aria-hidden="true" /> : <Pause size={17} aria-hidden="true" />}
          </button>
        )}
      </div>
      <div className="verify-messenger-speech" data-revealed={speechRevealed || confirmed}>
        <p className="verify-messenger-line">
          {confirmed ? 'Tudo certo!' : <><span>Agora só falta</span>{' '}<span>confirmar.</span></>}
        </p>
        <p className="verify-messenger-message">
          {confirmed
            ? 'Vamos para o próximo passo da sua jornada.'
            : <>
                <span>{hasContext ? 'Com o código em mãos,' : 'Abra o link do e-mail'}</span>{' '}
                <span onAnimationEnd={() => setSpeechRevealed(true)}>
                  {hasContext ? 'você já pode concluir esta etapa.' : 'para continuar com segurança.'}
                </span>
              </>}
        </p>
      </div>
    </div>
  );
}
