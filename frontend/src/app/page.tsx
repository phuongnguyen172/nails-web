import Image from "next/image";
import { SiteHeader } from "../components/site-header";
import { salon } from "../data/salon";

export default function HomePage() {
  const { contact, heroImage } = salon;

  return (
    <>
      <SiteHeader salonName={salon.name} />
      <main id="main-content" tabIndex={-1}>
        <section className="shell hero" aria-labelledby="hero-heading">
          <div className="hero-copy">
            <p className="eyebrow">
              <span aria-hidden="true">✦</span>{" "}
              {salon.isPreview ? "Nail salon website preview" : "Manicures · Pedicures · Nail art"}
            </p>
            <h1 id="hero-heading">
              A little polish.
              <br />
              <em>A lot of you.</em>
            </h1>
            <p className="lede">
              A nail studio for the colors you always come back to and the designs you’ve been
              meaning to try.
            </p>
            <div className="hero-actions flex flex-wrap items-center gap-x-6 gap-y-2">
              <a href="#services" className="button">
                Explore services <span aria-hidden="true">↘</span>
              </a>
              <a href="#gallery" className="text-link">
                View gallery <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
          <figure className="hero-visual">
            <Image
              src={heroImage.src}
              alt={heroImage.alt}
              width={heroImage.width}
              height={heroImage.height}
              preload
            />
            {salon.isPreview && <figcaption>Illustrative image</figcaption>}
          </figure>
        </section>

        <section id="services" className="section services" aria-labelledby="services-heading">
          <div className="shell services-layout">
            <div className="section-intro">
              <p className="eyebrow">The menu</p>
              <h2 id="services-heading">Services & pricing</h2>
              <p className="section-description">
                {salon.isPreview
                  ? "Sample service menu. Offerings and prices are pending confirmation."
                  : "Find the right treatment for your hands and feet."}
              </p>
            </div>
            <ul className="service-list" role="list">
              {salon.services.map(({ name, description, price }) => (
                <li key={name} className="service">
                  <div>
                    <h3>{name}</h3>
                    <p>{description}</p>
                  </div>
                  <span className="service-price">{price ?? "Price pending"}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="gallery" className="shell section gallery" aria-labelledby="gallery-heading">
          <div className="gallery-intro">
            <div>
              <p className="eyebrow">The gallery</p>
              <h2 id="gallery-heading">Nail inspiration</h2>
            </div>
            {salon.isPreview && (
              <p className="section-description">
                Generated sample images for design inspiration. Actual salon photos are pending.
              </p>
            )}
          </div>
          <div className="gallery-grid">
            {salon.gallery.map(({ title, style, src, alt, width, height }) => (
              <figure key={title}>
                <Image src={src} alt={alt} width={width} height={height} />
                <figcaption>
                  <h3>{title}</h3>
                  <p>{style}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section id="visit" className="section visit" aria-labelledby="visit-heading">
          <div className="shell">
            <p className="eyebrow">Contact & location</p>
            <h2 id="visit-heading">Plan your visit</h2>
            {salon.isPreview && (
              <p className="section-description">Studio information is pending confirmation.</p>
            )}
            <div className="visit-grid">
              <div className="visit-detail">
                <h3>Location</h3>
                {contact.address ? <address>{contact.address}</address> : <p>Address pending.</p>}
                {contact.mapUrl ? (
                  <a className="text-link" href={contact.mapUrl}>
                    Get directions <span aria-hidden="true">↗</span>
                  </a>
                ) : (
                  <p>Map link pending.</p>
                )}
              </div>
              <div className="visit-detail">
                <h3>Opening hours</h3>
                {contact.hours.length ? (
                  <dl>
                    {contact.hours.map(({ days, time }) => (
                      <div key={days}>
                        <dt>{days}</dt>
                        <dd>{time}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p>Opening hours pending.</p>
                )}
              </div>
              <div className="visit-detail">
                <h3>Get in touch</h3>
                {contact.phone ? (
                  <a className="text-link" href={`tel:${contact.phone.number}`}>
                    {contact.phone.display}
                  </a>
                ) : (
                  <p>Phone number pending.</p>
                )}
                {contact.email ? (
                  <a className="text-link" href={`mailto:${contact.email}`}>
                    {contact.email}
                  </a>
                ) : (
                  <p>Email address pending.</p>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="shell site-footer">
        <div className="footer-brand">
          <span className="brand-mark" aria-hidden="true">
            ✦
          </span>
          <span>{salon.name}</span>
          {salon.isPreview && <small>Placeholder salon name</small>}
        </div>
        <a className="text-link" href="#top">
          Back to top <span aria-hidden="true">↑</span>
        </a>
      </footer>
    </>
  );
}
