import { useEffect, useId, useRef } from 'react';

type PreviewKind = 'workout' | 'nutrition' | 'progress';

const sets = [
  { load: 40, reps: 12 },
  { load: 45, reps: 10 },
  { load: 45, reps: 10 },
];

const curve = 'M 4 40 C 22 40 31 31 48 31 S 71 37 85 34 S 113 20 129 20 S 150 24 163 23 S 186 12 208 9';

function WorkoutPreview() {
  return (
    <>
      <span className="micro-card-label">Supino reto</span>
      <ol className="micro-card-sets" aria-label="Séries concluídas">
        {sets.map(({ load, reps }, index) => (
          <li className="micro-card-set" key={index}>
            <span>Série {index + 1}</span>
            <strong>{load} kg</strong>
            <strong>{reps} reps</strong>
            <span className="micro-card-check" aria-hidden="true"
              data-motion-end={index === sets.length - 1 ? '' : undefined}>
              <svg viewBox="0 0 16 16" width="12" height="12" fill="none">
                <path d="m3.5 8 3 3 6-6" pathLength="1" stroke="currentColor" strokeWidth="2"
                  strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </li>
        ))}
      </ol>
    </>
  );
}

function NutritionPreview() {
  return (
    <>
      <div className="micro-card-values">
        <strong>1.560 <small>kcal</small></strong>
        <span>de 2.100</span>
      </div>
      <div className="micro-card-rail" role="meter" aria-label="Calorias consumidas" aria-valuemin={0}
        aria-valuemax={2100} aria-valuenow={1560}>
        <span data-motion-end="" />
      </div>
    </>
  );
}

function ProgressPreview() {
  const gradientId = useId();

  return (
    <>
      <span className="micro-card-label">Volume de treino</span>
      <div className="micro-card-values">
        <strong>2.640 <small>kg</small></strong>
      </div>
      <svg className="micro-card-chart" viewBox="0 0 216 55" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="currentColor" stopOpacity=".22" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path className="micro-card-chart-fill" d={`${curve} V 54 H 4 Z`} fill={`url(#${gradientId})`} />
        <path className="micro-card-chart-line" d={curve} pathLength="1" />
        <circle className="micro-card-chart-dot" cx="208" cy="9" r="3.5" data-motion-end="" />
      </svg>
    </>
  );
}

export function LandingProductMicroCard({ kind }: { kind: PreviewKind }) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card || typeof IntersectionObserver === 'undefined') return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (preference.matches) return;

    const threshold = 0.55;
    let finished = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!finished) card.dataset.motion = entry.intersectionRatio >= threshold ? 'playing' : 'paused';
    }, { threshold });
    const finish = () => {
      finished = true;
      observer.disconnect();
      delete card.dataset.motion;
    };
    const finishAtRest = (event: AnimationEvent) => {
      if (event.target instanceof Element && event.target.hasAttribute('data-motion-end')) finish();
    };
    const stopForReducedMotion = () => {
      if (preference.matches) finish();
    };

    card.dataset.motion = 'paused';
    card.addEventListener('animationend', finishAtRest);
    preference.addEventListener('change', stopForReducedMotion);
    observer.observe(card);
    return () => {
      finish();
      card.removeEventListener('animationend', finishAtRest);
      preference.removeEventListener('change', stopForReducedMotion);
    };
  }, []);

  return (
    <div ref={cardRef} className={`landing-micro-card landing-micro-card--${kind}`}
      role="group" aria-label="Dados demonstrativos">
      {kind === 'workout' ? <WorkoutPreview /> : kind === 'nutrition' ? <NutritionPreview /> : <ProgressPreview />}
    </div>
  );
}
