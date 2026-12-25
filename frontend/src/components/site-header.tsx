import {
  authPaths,
  copy,
  languageNames,
  languagePaths,
  languages,
  type Language,
} from "../data/languages";

const links = [
  { href: "#services", label: copy.navServices },
  { href: "#gallery", label: copy.navGallery },
  { href: "#visit", label: copy.navVisit },
];

export function SiteHeader({ salonName, language }: { salonName: string; language: Language }) {
  return (
    <header id="top" className="site-header">
      <a className="skip-link" href="#main-content">
        {copy.skip[language]}
      </a>
      <div className="shell header-inner">
        <a className="wordmark" href="#top" lang="en">
          <span className="brand-mark" aria-hidden="true" />
          {salonName}
        </a>
        <nav aria-label={copy.navigation[language]} className="site-nav">
          {links.map(({ href, label }) => (
            <a key={href} href={href}>
              {label[language]}
            </a>
          ))}
          <a href={authPaths[language]}>{copy.navAccount[language]}</a>
        </nav>
        <div className="header-actions">
          <a className="header-cta" href="#visit">
            {copy.planVisit[language]} <span aria-hidden="true">↗</span>
          </a>
          <div className="language-switcher" role="group" aria-label={copy.language[language]}>
            {languages.map((option) => (
              <a
                key={option}
                href={languagePaths[option]}
                hrefLang={option}
                lang={option}
                aria-label={`${option.toUpperCase()} – ${languageNames[option]}`}
                aria-current={option === language ? "page" : undefined}
              >
                {option.toUpperCase()}
              </a>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
