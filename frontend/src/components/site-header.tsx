import {
  authPaths,
  bookingPaths,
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

export function SiteHeader({
  salonName,
  language,
  booking = false,
}: {
  salonName: string;
  language: Language;
  booking?: boolean;
}) {
  const currentPaths = booking ? bookingPaths : languagePaths;
  const home = booking ? languagePaths[language] : "";

  return (
    <header id="top" className="site-header">
      <a className="skip-link" href="#main-content">
        {copy.skip[language]}
      </a>
      <div className="shell header-inner">
        <a className="wordmark" href={home || "#top"} lang="en">
          <span className="brand-mark" aria-hidden="true" />
          {salonName}
        </a>
        <nav aria-label={copy.navigation[language]} className="site-nav">
          {links.map(({ href, label }) => (
            <a key={href} href={home + href}>
              {label[language]}
            </a>
          ))}
          <a href={authPaths[language]}>{copy.navAccount[language]}</a>
        </nav>
        <div className="header-actions">
          {!booking && (
            <a className="header-cta" href={bookingPaths[language]}>
              {copy.bookingPreview[language]}
            </a>
          )}
          <div className="language-switcher" role="group" aria-label={copy.language[language]}>
            {languages.map((option) => (
              <a
                key={option}
                href={currentPaths[option]}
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
