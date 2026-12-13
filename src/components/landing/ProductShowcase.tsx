import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const slides = [
  { title: 'Seu dia', image: new URL('../../assets/landing/product-home.png', import.meta.url).href, height: 1923, alt: 'Tela atual da Home do Kindra com saudação e ofensiva' },
  { title: 'Nutrição', image: new URL('../../assets/landing/product-nutrition.png', import.meta.url).href, height: 995, alt: 'Tela atual de Nutrição com balanço do dia, macronutrientes e registro de alimentos' },
  { title: 'Treinos', image: new URL('../../assets/landing/product-workouts.png', import.meta.url).href, height: 1377, alt: 'Tela atual de Treinos com rotina do dia e planejamento semanal' },
];
// Reavaliar o intervalo quando as screenshots definitivas substituírem as atuais.
const AUTO_SLIDE_DURATION_MS = 8000;

const sequence = [2, 0, 1, 2, 0];

export function ProductShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const figureRef = useRef<HTMLElement>(null);
  const gesture = useRef<{ x: number; y: number } | null>(null);
  const [position, setPosition] = useState(1);
  const [moving, setMoving] = useState(false);
  const [reduced, setReduced] = useState(true);
  const [modeChoice, setModeChoice] = useState<'auto' | 'manual' | null>(null);
  const [visible, setVisible] = useState(false);
  const [hidden, setHidden] = useState(false);
  const progressRef = useRef<Animation | null>(null);
  const indicatorsRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const active = sequence[position];
  const mode = reduced ? 'manual' : modeChoice ?? 'auto';
  const automatic = mode === 'auto';

  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const animations: Animation[] = [];
    const update = () => { setReduced(preference.matches); if (preference.matches) animations.forEach(a => a.cancel()); };
    update();
    preference.addEventListener('change', update);
    const visibility = () => setHidden(document.hidden);
    visibility();
    document.addEventListener('visibilitychange', visibility);
    let observer: IntersectionObserver | undefined;
    try {
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.target === figureRef.current) setVisible(entry.isIntersecting);
          const target = entry.target as HTMLElement;
          if (!entry.isIntersecting || target.dataset.productRevealed) continue;
          target.dataset.productRevealed = 'true';
          if (preference.matches) continue;
          const parts = target === figureRef.current ? [target] : [...target.querySelectorAll<HTMLElement>('[data-product-reveal]')];
          parts.forEach((part, i) => {
            try {
              animations.push(part.animate([{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 750, delay: target === figureRef.current ? 280 : i * 120, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
            } catch { /* Content remains visible when animation is unavailable. */ }
          });
        }
      }, { threshold: 0.12 });
      if (sectionRef.current) observer.observe(sectionRef.current.querySelector('.landing-product-heading')!);
      if (figureRef.current) observer.observe(figureRef.current);
    } catch { /* The static presentation remains available. */ }
    return () => {
      observer?.disconnect();
      preference.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', visibility);
      animations.forEach(a => a.cancel());
      sectionRef.current?.querySelectorAll('[data-product-revealed]').forEach(el => el.removeAttribute('data-product-revealed'));
    };
  }, []);

  useEffect(() => {
    if (!automatic || moving) return;
    const fill = indicatorsRef.current?.querySelector<HTMLElement>('[aria-pressed="true"] i');
    if (!fill) return;

    const animation = fill.animate([
      { transform: 'scaleX(0)' },
      { transform: 'scaleX(1)' },
    ], { duration: AUTO_SLIDE_DURATION_MS, easing: 'linear', fill: 'forwards' });
    animation.pause();
    animation.onfinish = () => {
      setMoving(true);
      setPosition(p => p + 1);
    };
    progressRef.current = animation;
    return () => {
      animation.onfinish = null;
      animation.cancel();
      progressRef.current = null;
    };
  }, [active, automatic, moving]);

  useEffect(() => {
    const animation = progressRef.current;
    if (!animation) return;
    if (!automatic || hovered || focused || hidden || !visible || moving) {
      animation.pause();
    } else {
      animation.play();
    }
  }, [active, automatic, moving, hovered, focused, hidden, visible]);

  useEffect(() => {
    if (!moving) return;
    // Also settle when transitions are disabled or the browser skips transitionend.
    const timeout = setTimeout(() => {
      setPosition(p => p === 0 ? 3 : p === 4 ? 1 : p);
      setMoving(false);
    }, reduced ? 0 : 720);
    return () => clearTimeout(timeout);
  }, [moving, reduced]);

  function navigate(step: number) {
    if (moving) return;
    setMoving(true);
    setPosition(p => p + step);
  }

  return (
    <section ref={sectionRef} className="landing-product public-container product-showcase" aria-labelledby="product-title">
      <div className="landing-section-label"><span>03 / O PRODUTO</span><span>O KINDRA É REAL</span></div>
      <div className="landing-product-heading">
        <h2 id="product-title"><span className="product-line-mask"><span data-product-reveal>Uma rotina.</span></span><span className="product-line-mask"><span data-product-reveal>Um lugar.</span></span></h2>
        <p data-product-reveal>O seu dia ganha contexto: treino, alimentação e registros acessíveis na mesma experiência.</p>
      </div>
      <figure ref={figureRef} className="landing-product-figure" data-mode={mode} aria-label="Capturas do Kindra" aria-roledescription="carrossel" tabIndex={0}
        onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
        onFocusCapture={() => setFocused(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}
        onKeyDown={event => { if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); event.currentTarget.focus(); navigate(event.key === 'ArrowRight' ? 1 : -1); } }}>
        <div className="landing-product-gallery product-carousel-window"
          onPointerDown={event => { gesture.current = { x: event.clientX, y: event.clientY }; }}
          onPointerCancel={() => { gesture.current = null; }}
          onPointerUp={event => {
            const start = gesture.current; gesture.current = null;
            if (!start) return;
            const dx = event.clientX - start.x; const dy = event.clientY - start.y;
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) navigate(dx < 0 ? 1 : -1);
          }}>
          <div className={`product-carousel-track${moving && !reduced ? ' is-moving' : ''}`} style={{ '--product-offset': `${25 - position * 50}%`, '--product-mobile-offset': `${-position * 100}%` } as CSSProperties}>
            {sequence.map((slideIndex, index) => {
              const slide = slides[slideIndex];
              return <div className={`product-carousel-slide${slideIndex === active ? ' is-active' : ''}`} key={index} aria-hidden={index !== position} role="group" aria-roledescription="slide" aria-label={`${slideIndex + 1} de 3 — ${slide.title}`}>
                <div className="product-capture">
                  <img src={slide.image} width="390" height={slide.height} loading="lazy" draggable="false" alt={index === position ? slide.alt : ''} />
                </div>
              </div>;
            })}
          </div>
        </div>
        <div className="product-carousel-controls">
          <button type="button" aria-label="Captura anterior" onClick={() => navigate(-1)} disabled={moving}><ChevronLeft size={18} /></button>
          <div ref={indicatorsRef} className="product-carousel-indicators" aria-label="Selecionar captura">
            {slides.map((slide, index) => (
              <button key={slide.title} type="button" aria-label={`Mostrar ${slide.title}`} aria-pressed={active === index} disabled={moving}
                data-complete={automatic && index < active}
                onClick={() => {
                  if (index === active) {
                    if (progressRef.current) progressRef.current.currentTime = 0;
                    return;
                  }
                  setMoving(true);
                  setPosition(index + 1);
                }}>
                <span><i aria-hidden="true" /></span>
              </button>
            ))}
          </div>
          <button type="button" aria-label="Próxima captura" onClick={() => navigate(1)} disabled={moving}><ChevronRight size={18} /></button>
        </div>
        <div className="product-carousel-meta">
          <p className="product-current-label" aria-live="off">{slides[active].title}</p>
          <div className="product-mode" role="group" aria-label="Modo de navegação das capturas">
            <button type="button" aria-pressed={automatic} disabled={reduced}
              title={reduced ? 'Avanço automático indisponível com movimento reduzido' : undefined}
              onClick={() => setModeChoice('auto')}>Auto</button>
            <span aria-hidden="true">|</span>
            <button type="button" aria-pressed={!automatic} onClick={() => setModeChoice('manual')}>Manual</button>
          </div>
        </div>
        <figcaption>Telas reais do Kindra · dados demonstrativos</figcaption>
      </figure>
    </section>
  );
}
