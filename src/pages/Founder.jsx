import { useRef } from "react";
import logoMark from "../assets/logo-mark.png";
import photo from "../assets/founder.jpg";
import coPhoto from "../assets/cofounder.jpg";
import { contact, founder, cofounder, projects } from "../data/content.js";
import { gsap, useGSAP } from "../lib/motion.js";

export default function Founder() {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".fp-hero__text > *", { y: 40, autoAlpha: 0, duration: 1, ease: "expo.out", stagger: 0.08, delay: 0.1 });
        gsap.from(".fp-photo", { y: 60, autoAlpha: 0, scale: 0.96, duration: 1.2, ease: "expo.out", delay: 0.2 });
        gsap.from(".fp-badge", { y: 20, autoAlpha: 0, duration: 0.8, ease: "back.out(2)", delay: 0.9 });
        gsap.utils.toArray("[data-fade]").forEach((el) =>
          gsap.from(el, { y: 40, autoAlpha: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } })
        );
      });
    },
    { scope: root }
  );

  const firstName = founder.name.split(" ")[0];

  return (
    <div ref={root} className="fp">
      <header className="fp-top">
        <div className="container fp-top__inner">
          <a href="/" className="brand" aria-label="Otterova home">
            <img src={logoMark} alt="" width="32" height="32" />
            <span>Otterova</span>
          </a>
          <nav className="fp-top__nav" aria-label="Primary">
            <a href="/">← Home</a>
            <a href="/#work">Work</a>
            <a href="/#contact" className="btn btn--dark btn--sm">
              <span className="btn__label"><span data-text="Let's talk">Contact us</span></span>
            </a>
          </nav>
        </div>
      </header>

      <main>
        <section className="fp-hero">
          <div className="container fp-hero__grid">
            <div className="fp-hero__text">
              <p className="section-label">The founders</p>
              <h1 className="fp-hero__name">{founder.name}</h1>
              <p className="fp-hero__role">
                {founder.role} <span aria-hidden="true">·</span> {founder.location}
              </p>
              <p className="fp-hero__intro">“{founder.intro}”</p>
              <div className="fp-hero__actions">
                <a href={`mailto:${contact.email}`} className="btn btn--brand">
                  <span className="btn__label"><span data-text={`Email ${firstName}`}>Work with {firstName}</span></span>
                </a>
                <a href={founder.instagram} target="_blank" rel="noopener noreferrer" className="btn btn--outline">
                  <span className="btn__label"><span data-text="Instagram ↗">Instagram ↗</span></span>
                </a>
              </div>
            </div>

            <figure className="fp-hero__media">
              <div className="fp-photo">
                <img src={photo} alt={`${founder.name}, founder of Otterova`} width="720" height="960" />
              </div>
              <figcaption className="fp-badge">
                <img src={logoMark} alt="" width="28" height="28" />
                <span>
                  <strong>{founder.name}</strong>
                  <small>Founder, Otterova</small>
                </span>
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="section section--muted">
          <div className="container fp-story">
            <div data-fade>
              <p className="section-label">The story</p>
              <h2 className="section-title">Building software that feels simple.</h2>
            </div>
            <div className="fp-story__body" data-fade>
              {founder.story.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              <ul className="fp-tags" aria-label="Focus areas">
                {founder.focus.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container fp-co">
            <figure className="fp-co__media" data-fade>
              <div className="fp-photo fp-photo--alt">
                <img src={coPhoto} alt={`${cofounder.name}, co-founder of Otterova`} width="720" height="960" loading="lazy" />
              </div>
            </figure>
            <div className="fp-co__text" data-fade>
              <p className="section-label">The co-founder</p>
              <h2 className="fp-co__name">{cofounder.name}</h2>
              <p className="fp-hero__role">{cofounder.role}</p>
              <p className="fp-co__intro">“{cofounder.intro}”</p>
              {cofounder.story.map((p, i) => (
                <p key={i} className="fp-co__p">{p}</p>
              ))}
              <ul className="fp-tags" aria-label="Aryan's focus areas">
                {cofounder.focus.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="section section--muted">
          <div className="container">
            <p className="section-label" data-fade>How we work</p>
            <div className="fp-principles">
              {founder.principles.map((p, i) => (
                <article key={p.title} className="fp-card" data-fade>
                  <span className="fp-card__num">0{i + 1}</span>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </article>
              ))}
            </div>

            <blockquote className="fp-quote" data-fade>
              <p>“{founder.quote}”</p>
              <cite>— {founder.name}</cite>
            </blockquote>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <p className="section-label" data-fade>Recent work</p>
            <div className="fp-work">
              {projects.map((p) => (
                <a key={p.name} href={p.url} target="_blank" rel="noopener noreferrer" className="fp-work__item" data-fade>
                  <img src={p.image} alt={`${p.name} website`} loading="lazy" />
                  <span className="fp-work__meta">
                    <strong>{p.name} ↗</strong>
                    <small>{p.scope}</small>
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section className="fp-cta">
          <div className="container fp-cta__inner" data-fade>
            <h2>Have an idea? Let’s build it together.</h2>
            <p>Tell Aman and Aryan about your project. You will get a reply within one working day.</p>
            <div className="fp-hero__actions">
              <a href="/#contact" className="btn btn--brand">
                <span className="btn__label"><span data-text="Start a project →">Start a project →</span></span>
              </a>
              <a href={contact.phoneHref} className="fp-cta__link">{contact.phone}</a>
              <a href={`mailto:${contact.email}`} className="fp-cta__link">{contact.email}</a>
            </div>
          </div>
        </section>
      </main>

      <footer className="fp-foot">
        <div className="container fp-foot__inner">
          <span>© {new Date().getFullYear()} Otterova · {contact.address}</span>
          <a href="/">otterova.com</a>
        </div>
      </footer>
    </div>
  );
}
