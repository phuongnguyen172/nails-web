const links = [
  { href: "#services", label: "Services" },
  { href: "#gallery", label: "Gallery" },
  { href: "#visit", label: "Visit" },
];

export function SiteHeader({ salonName }: { salonName: string }) {
  return (
    <header id="top" className="site-header">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <div className="shell header-inner">
        <a className="wordmark" href="#top">
          <span className="brand-mark" aria-hidden="true">
            ✦
          </span>
          {salonName}
        </a>
        <nav aria-label="Main navigation" className="site-nav">
          {links.map(({ href, label }) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>
        <a className="header-cta" href="#visit">
          Plan a visit <span aria-hidden="true">↗</span>
        </a>
      </div>
    </header>
  );
}
