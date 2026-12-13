import { Fragment, useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

const scenes = [
  {
    asset: 'note-taker',
    lines: [['Quero conhecer', 'você melhor.'], ['Para começar,', 'como posso te chamar?']],
  },
  {
    asset: 'starting-point',
    lines: [['Vamos conhecer', 'seu ponto de partida.'], ['Cada pessoa tem seu próprio ritmo.', 'Essas informações me ajudam', 'a adaptar sua experiência.']],
  },
  {
    asset: 'strategist',
    lines: [['Vamos encontrar', 'sua direção.'], ['Quero entender seus objetivos e sua rotina', 'para que essa jornada', 'faça sentido para você.']],
  },
  {
    asset: 'protector',
    lines: [['Falta pouco', 'para começarmos.'], ['Quero respeitar suas necessidades.', 'Vamos conversar', 'sobre alguns cuidados importantes.']],
  },
];

function supportsVideoAlpha(video: HTMLVideoElement) {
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

function Portrait({ asset, load, play, reducedMotion }: {
  asset: string;
  load: boolean;
  play: boolean;
  reducedMotion: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [entered, setEntered] = useState(load);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const showVideo = ready && !failed && !reducedMotion;
  const playing = showVideo && play;
  const source = `/assets/guardian/onboarding/${asset}`;

  useEffect(() => {
    if (load) setEntered(true);
  }, [load]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !playing) return;
    let active = true;
    void video.play().catch((error: unknown) => {
      if (active && !(error instanceof DOMException && error.name === 'AbortError')) setFailed(true);
    });
    return () => {
      active = false;
      video.pause();
    };
  }, [playing]);

  return (
    <div className="onboarding-portrait" id="onboarding-guardian-media" aria-hidden="true">
      <img src={`${source}.png`} width={500} height={700} alt="" hidden={showVideo} />
      {entered && !failed && (
        <video
          ref={videoRef}
          src={`${source}.webm`}
          width={500}
          height={700}
          muted
          loop
          playsInline
          preload="auto"
          hidden={!showVideo}
          onLoadedData={({ currentTarget }) => {
            if (supportsVideoAlpha(currentTarget)) setReady(true);
            else setFailed(true);
          }}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

function Dialogue({ lines, skip, pageVisible }: {
  lines: string[][];
  skip: boolean;
  pageVisible: boolean;
}) {
  const [revealed, setRevealed] = useState(skip);

  useEffect(() => {
    if (skip) setRevealed(true);
  }, [skip]);

  return (
    <div id="onboarding-guardian-dialogue" className="onboarding-dialogue" data-reveal={!revealed && !skip} data-page-visible={pageVisible}>
      {lines.map((line, row) => (
        <p key={line[0]}>
          {line.map((words, index) => (
            <span
              key={words}
              style={{ animationDelay: `${(row === 0 ? 100 : 620) + index * 160}ms` }}
              onAnimationEnd={row === lines.length - 1 && index === line.length - 1 ? () => setRevealed(true) : undefined}
            >
              {index > 0 ? ' ' : ''}{words}
            </span>
          ))}
        </p>
      ))}
    </div>
  );
}

export function OnboardingNarrative({ step }: { step: number }) {
  const scene = scenes[step - 1];
  const stageRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => setReducedMotion(media.matches);
    const updateVisibility = () => setPageVisible(!document.hidden);
    const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
    });
    if (observer) observer.observe(stage);
    else setInView(true);
    media.addEventListener('change', updateMotion);
    document.addEventListener('visibilitychange', updateVisibility);
    updateMotion();
    updateVisibility();
    return () => {
      observer?.disconnect();
      media.removeEventListener('change', updateMotion);
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, []);

  return (
    <aside className="onboarding-narrative" aria-label="Kindra">
      <div className="onboarding-scene" ref={stageRef}>
        <Fragment key={scene.asset}>
          <Portrait
            asset={scene.asset}
            load={inView && pageVisible && !reducedMotion}
            play={inView && pageVisible && !paused}
            reducedMotion={reducedMotion}
          />
        </Fragment>
        {!reducedMotion && (
          <button
            type="button"
            className="onboarding-motion"
            aria-controls="onboarding-guardian-media onboarding-guardian-dialogue"
            aria-label={paused ? 'Retomar animações do Kindra' : 'Pausar animações do Kindra'}
            onClick={() => setPaused(value => !value)}
          >
            {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
          </button>
        )}
      </div>
      <Fragment key={scene.asset}>
        <Dialogue lines={scene.lines} skip={paused || reducedMotion} pageVisible={pageVisible} />
      </Fragment>
    </aside>
  );
}
