import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { Brand } from '../components/ui/Brand';
import { LandingHero } from '../components/landing/LandingHero';
import { LandingContextGuardian } from '../components/landing/LandingContextGuardian';
import { LandingDisciplineGuardian } from '../components/landing/LandingDisciplineGuardian';
import { LandingProductMicroCard } from '../components/landing/LandingProductMicroCard';
import { LandingStreak } from '../components/landing/LandingStreak';
import { ProductShowcase } from '../components/landing/ProductShowcase';
import './public.css';


const pillars = [
  { number: '01', name: 'Treino', preview: 'workout', description: 'Planeje a semana. Registre séries, cargas e repetições quando for a hora de treinar.' },
  { number: '02', name: 'Nutrição', preview: 'nutrition', description: 'Reúna refeições, água e metas em um lugar que acompanha o seu dia.' },
  { number: '03', name: 'Evolução', preview: 'progress', description: 'Volte aos seus registros para entender o caminho que está construindo.' },
] as const;

export function Landing() {
  const reduceMotion = useReducedMotion();
  const systemRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Kindra — Treino e nutrição em um só lugar';
    return () => { document.title = previousTitle; };
  }, []);

  useEffect(() => {
    const section = systemRef.current;
    if (!section || typeof IntersectionObserver === 'undefined' || typeof section.animate !== 'function') return;

    const targets = [...section.querySelectorAll<HTMLElement>('.landing-system-intro h2, .landing-pillar')];
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const revealed = new Set<HTMLElement>();
    const animations: Animation[] = [];
    let observer: IntersectionObserver | undefined;
    let disposed = false;

    try {
      observer = new IntersectionObserver((entries) => {
        if (disposed) return;

        for (const entry of entries) {
          const target = entry.target as HTMLElement;
          if (!entry.isIntersecting || revealed.has(target)) continue;
          revealed.add(target);
          observer?.unobserve(target);
          if (preference.matches) continue;

          const index = targets.indexOf(target);
          const isTitle = index === 0;
          const compact = window.matchMedia('(max-width: 1023px)').matches;
          const start = isTitle
            ? `translate(${compact ? -18 : -28}px, ${compact ? 6 : 8}px)`
            : `translateY(${compact ? 12 : 16}px)`;

          try {
            animations.push(target.animate([
              { opacity: 0, transform: start },
              { opacity: 1, transform: 'none' },
            ], {
              duration: isTitle ? 650 : 540,
              delay: isTitle ? 0 : 180 + (index - 1) * 120,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              fill: 'backwards',
            }));
          } catch {
            // Content is visible by default if animation cannot start.
          }
        }
      }, { threshold: 0.15, rootMargin: '0px 0px 24px 0px' });
      for (const target of targets) observer.observe(target);
    } catch {
      disposed = true;
      observer?.disconnect();
      return;
    }

    const stopForReducedMotion = () => {
      if (preference.matches) animations.forEach(animation => animation.cancel());
    };
    preference.addEventListener('change', stopForReducedMotion);

    return () => {
      disposed = true;
      observer?.disconnect();
      preference.removeEventListener('change', stopForReducedMotion);
      animations.forEach(animation => animation.cancel());
    };
  }, []);

  return (
    <div className="public-page kindra-landing">
      <a href="#conteudo" className="skip-link">Pular para o conteúdo</a>
      <header className="public-header public-container">
        <Link to="/" aria-label="Kindra — página inicial"><Brand mark="guardian-v2" /></Link>
        <nav aria-label="Navegação principal" className="public-nav">
          <a href="#sistema" className="landing-nav-detail">O Kindra</a>
          <Link to="/login" className="kindra-button button-ghost button-sm">Entrar</Link>
          <Link to="/register" className="kindra-button button-outline button-sm">Criar conta</Link>
        </nav>
      </header>

      <main id="conteudo" tabIndex={-1}>
        <LandingHero />

        <section id="disciplina" className="landing-discipline" aria-labelledby="discipline-title">
          <div className="public-container landing-discipline-inner">
            <div className="landing-section-label"><span>01 / A IDEIA</span><span>DISCIPLINA</span></div>
            <motion.div className="landing-discipline-copy" initial={reduceMotion ? false : { opacity: 0, x: -28 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.35 }} transition={{ duration: 0.7 }}>
              <p>Motivação passa.</p>
              <h2 id="discipline-title">Disciplina<br /><em>permanece<span>.</span></em></h2>
              <span>Não é sobre fazer tudo. É sobre continuar fazendo o que importa.</span>
            </motion.div>
            <LandingDisciplineGuardian />
          </div>
        </section>

        <section ref={systemRef} id="sistema" className="landing-system public-container" aria-labelledby="system-title">
          <div className="landing-section-label"><span>02 / O SISTEMA</span><span>FEITO PARA O SEU DIA</span></div>
          <div className="landing-system-intro">
            <h2 id="system-title">Tudo se<br /><span>conecta.</span></h2>
            <p>Planeje, registre e acompanhe. Cada parte da sua rotina encontra seu lugar.</p>
          </div>
          <div className="landing-pillar-list">
            {pillars.map((pillar) => (
              <article className="landing-pillar" key={pillar.number}>
                <span className="landing-pillar-number">{pillar.number}</span>
                <h3>{pillar.name}</h3>
                <LandingProductMicroCard kind={pillar.preview} />
                <p>{pillar.description}</p>
                <ArrowUpRight size={22} aria-hidden="true" />
              </article>
            ))}
          </div>
        </section>

        <ProductShowcase />

        <section className="landing-progress public-container" aria-labelledby="progress-title">
          <div className="landing-section-label"><span>04 / O CAMINHO</span><span>PROGRESSO</span></div>
          <div className="landing-progress-layout">
            <div>
              <h2 id="progress-title">O progresso<br />tem memória<span>.</span></h2>
              <p>Um treino concluído. Uma refeição registrada. Uma marca revisitada. O Kindra ajuda você a enxergar o que está construindo.</p>
              <div className="landing-progress-notes" aria-label="O que você pode acompanhar"><span>Treinos</span><span>Alimentação</span><span>Evolução</span></div>
            </div>
            <LandingContextGuardian scene="trophy" />
          </div>
        </section>

        <section className="landing-guardian-moment" aria-labelledby="guardian-title">
          <div className="public-container landing-guardian-inner">
            <div className="landing-guardian-copy"><p className="landing-moment-overline">PRESENÇA, TODOS OS DIAS</p><h2 id="guardian-title">Nem todo dia<br />vai ser fácil.<br /><span>Continue mesmo assim.</span></h2><p>O importante é poder voltar.</p></div>
            <figure className="landing-streak-figure">
              <figcaption className="landing-streak-label">Ofensiva</figcaption>
              <LandingStreak />
            </figure>
          </div>
        </section>

        <section className="landing-start public-container" aria-labelledby="start-title">
          <p className="landing-moment-overline">SEU PRÓXIMO PASSO</p>
          <h2 id="start-title">Comece hoje<span>.</span><br />Continue amanhã.</h2>
          <div className="landing-start-actions"><Link to="/register" className="kindra-button button-primary button-lg">Criar conta <ArrowUpRight size={18} aria-hidden="true" /></Link><Link to="/login" className="landing-text-link">Já usa o Kindra? Entrar <ArrowUpRight size={16} aria-hidden="true" /></Link></div>
        </section>
      </main>
      <footer className="public-footer public-container"><Link to="/" aria-label="Kindra — página inicial"><Brand mark="guardian-v2" /></Link><nav aria-label="Links do rodapé" className="landing-footer-links"><Link to="/register">Criar conta</Link><Link to="/login">Já tenho conta</Link><a href="#conteudo">Voltar ao início ↑</a></nav></footer>
    </div>
  );
}
