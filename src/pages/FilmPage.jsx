import logoMark from "../assets/logo-mark.png";
import { contact } from "../data/content.js";

export const FILM = {
  title: "Otterova launch film",
  src: "/video/otterova-launch-film.mp4",
  poster: "/video/otterova-launch-film.jpg",
  duration: "1:02",
};

export default function FilmPage() {
  return (
    <div className="fm">
      <header className="fp-top">
        <div className="container fp-top__inner">
          <a href="/" className="brand" aria-label="Otterova home">
            <img src={logoMark} alt="" width="32" height="32" />
            <span>Otterova</span>
          </a>
          <nav className="fp-top__nav" aria-label="Primary">
            <a href="/">← Home</a>
            <a href="/founder/">Founders</a>
            <a href="/#contact" className="btn btn--dark btn--sm">
              <span className="btn__label"><span data-text="Let's talk">Contact us</span></span>
            </a>
          </nav>
        </div>
      </header>

      <main className="container fm__main">
        <div className="fm__head">
          <p className="section-label">Video · {FILM.duration}</p>
          <h1 className="fm__title">Otterova in 60 seconds</h1>
          <p className="fm__lead">
            The Otterova launch film: who we are, what we build and how we work, told the short way. Sound on.
          </p>
        </div>

        <div className="fm__player">
          <video src={FILM.src} poster={FILM.poster} controls playsInline preload="metadata" title={FILM.title} />
        </div>

        <div className="fm__info">
          <div>
            <h2>About the film</h2>
            <p>
              Otterova is a software design and development studio in Gurugram, India. In just over a minute, this
              film shows how we help growing businesses go from an idea to a finished product:
            </p>
            <ul>
              <li>The services we offer: websites, mobile apps, product design and AI tools.</li>
              <li>How every project starts by turning a rough idea into a clear plan with scope, timeline and a fixed price.</li>
              <li>A look at the kind of polished, easy-to-use software we design and build.</li>
            </ul>
            <p style={{ marginTop: 14 }}>Have a project in mind? Let’s build it, together.</p>
          </div>

          <aside className="fm__facts">
            <dl>
              <dt>Length</dt><dd>{FILM.duration}</dd>
              <dt>By</dt><dd>Otterova Agency</dd>
              <dt>Location</dt><dd>{contact.address}</dd>
            </dl>
            <a href="/#contact" className="btn btn--brand btn--block">
              <span className="btn__label"><span data-text="Start a project →">Start a project →</span></span>
            </a>
          </aside>
        </div>
      </main>

      <footer className="fp-foot">
        <div className="container fp-foot__inner">
          <span>© {new Date().getFullYear()} Otterova Agency</span>
          <span className="lg__footlinks">
            <a href="/founder/">Founders</a>
            <a href="/privacy/">Privacy policy</a>
            <a href="/terms/">Terms</a>
          </span>
        </div>
      </footer>
    </div>
  );
}
