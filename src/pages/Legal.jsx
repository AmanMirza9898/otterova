import logoMark from "../assets/logo-mark.png";
import { contact } from "../data/content.js";

export default function Legal({ doc, other }) {
  return (
    <div className="lg">
      <header className="fp-top">
        <div className="container fp-top__inner">
          <a href="/" className="brand" aria-label="Otterova home">
            <img src={logoMark} alt="" width="32" height="32" />
            <span>Otterova</span>
          </a>
          <nav className="fp-top__nav" aria-label="Primary">
            <a href="/">← Home</a>
            <a href="/#contact" className="btn btn--dark btn--sm">
              <span className="btn__label"><span data-text="Let's talk">Contact us</span></span>
            </a>
          </nav>
        </div>
      </header>

      <main className="container lg__main">
        <p className="section-label">Legal</p>
        <h1 className="lg__title">{doc.title}</h1>
        <p className="lg__updated">Last updated: {doc.updated}</p>
        <p className="lg__intro">{doc.intro}</p>

        <ol className="lg__toc" aria-label="Contents">
          {doc.sections.map((s, i) => (
            <li key={s.h}><a href={`#s${i + 1}`}>{s.h}</a></li>
          ))}
        </ol>

        {doc.sections.map((s, i) => (
          <section key={s.h} id={`s${i + 1}`} className="lg__section">
            <h2><span>{String(i + 1).padStart(2, "0")}</span>{s.h}</h2>
            {s.p?.map((p, j) => <p key={j}>{p}</p>)}
            {s.list && (
              <ul>
                {s.list.map((li, j) => <li key={j}>{li}</li>)}
              </ul>
            )}
            {s.after?.map((p, j) => <p key={`a${j}`}>{p}</p>)}
            {s.link && <p><a className="lg__link" href={s.link.href}>{s.link.label}</a></p>}
          </section>
        ))}

        <section className="lg__contact">
          <h2>Questions?</h2>
          <p>
            Contact us at <a href={`mailto:${contact.email}`}>{contact.email}</a> or{" "}
            <a href={contact.phoneHref}>{contact.phone}</a>.<br />
            Otterova, {contact.address}
          </p>
        </section>
      </main>

      <footer className="fp-foot">
        <div className="container fp-foot__inner">
          <span>© {new Date().getFullYear()} Otterova</span>
          <span className="lg__footlinks">
            <a href={other.href}>{other.label}</a>
            <a href="/founder/">Founders</a>
            <a href="/">otterova.com</a>
          </span>
        </div>
      </footer>
    </div>
  );
}
