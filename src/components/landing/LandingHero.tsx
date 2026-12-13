import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { LandingRecharge } from './LandingRecharge';

export function LandingHero() {
  return (
    <section className="landing-hero" aria-labelledby="hero-title">
      <div className="hero-layout">
        <div className="hero-copy">
          <p className="hero-kicker">TREINO · NUTRIÇÃO · EVOLUÇÃO</p>
          <h1 id="hero-title" className="hero-title">Continue<span>.</span></h1>
          <p className="hero-statement">
            Um dia de cada vez.
            <strong>Um caminho inteiro pela frente.</strong>
          </p>
          <div className="hero-actions">
            <Link to="/register" className="kindra-button button-primary button-lg">
              Criar conta <ArrowUpRight size={19} aria-hidden="true" />
            </Link>
            <Link to="/login" className="landing-text-link">
              Já tenho conta <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>
          <p className="hero-description">
            O Kindra reúne seus treinos, sua alimentação e sua evolução para você seguir com clareza.
          </p>
        </div>
        <LandingRecharge />
      </div>
      <a href="#disciplina" className="landing-scroll-cue">
        Descubra o Kindra <ArrowDown size={17} aria-hidden="true" />
      </a>
    </section>
  );
}
