import Image from "next/image";
import { SiteHeader } from "./site-header";
import { bookingPaths, copy, type Language } from "../data/languages";
import { salon } from "../data/salon";

export function HomePage({ language }: { language: Language }) {
  const { contact, heroImage } = salon;

  return (
    <>
      <SiteHeader salonName={salon.name} language={language} />
      <main id="main-content" tabIndex={-1}>
        <section className="shell hero" aria-labelledby="hero-heading">
          <div className="hero-copy">
            <p className="eyebrow">
              {salon.isPreview ? copy.preview[language] : copy.categories[language]}
            </p>
            <h1 id="hero-heading">
              {copy.headline[language]}
              <br />
              <em>{copy.headlineEmphasis[language]}</em>
            </h1>
            <p className="lede">{copy.introduction[language]}</p>
            <div className="hero-actions flex flex-wrap items-center gap-x-6 gap-y-2">
              <a href="#services" className="button">
                {copy.exploreServices[language]} <span aria-hidden="true">↘</span>
              </a>
              <a href="#gallery" className="text-link">
                {copy.viewGallery[language]} <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
          <figure className="hero-visual">
            <Image
              src={heroImage.src}
              alt={heroImage.alt[language]}
              width={heroImage.width}
              height={heroImage.height}
              preload
            />
            {salon.isPreview && <figcaption>{copy.illustrativeImage[language]}</figcaption>}
          </figure>
        </section>

        <section id="services" className="section services" aria-labelledby="services-heading">
          <div className="shell services-layout">
            <div className="section-intro">
              <p className="eyebrow">{copy.menuLabel[language]}</p>
              <h2 id="services-heading">{copy.servicesHeading[language]}</h2>
              <p className="section-description">
                {salon.isPreview
                  ? copy.servicesPreview[language]
                  : copy.servicesDescription[language]}
              </p>
              <a
                className="text-link mt-3 underline underline-offset-4"
                href={bookingPaths[language]}
              >
                {copy.bookingPreview[language]}
              </a>
            </div>
            <ul className="service-list" role="list">
              {salon.services.map(({ id, name, description, price }) => (
                <li key={id} className="service">
                  <div>
                    <h3>{name[language]}</h3>
                    <p>{description[language]}</p>
                  </div>
                  <span className="service-price">{price ?? copy.pricePending[language]}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="gallery" className="shell section gallery" aria-labelledby="gallery-heading">
          <div className="gallery-intro">
            <div>
              <p className="eyebrow">{copy.galleryLabel[language]}</p>
              <h2 id="gallery-heading">{copy.galleryHeading[language]}</h2>
            </div>
            {salon.isPreview && (
              <p className="section-description">{copy.galleryPreview[language]}</p>
            )}
          </div>
          <div className="gallery-grid">
            {salon.gallery.map(({ title, style, src, alt, width, height }) => (
              <figure key={src}>
                <Image src={src} alt={alt[language]} width={width} height={height} />
                <figcaption>
                  <h3>{title[language]}</h3>
                  <p>{style[language]}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section id="visit" className="section visit" aria-labelledby="visit-heading">
          <div className="shell">
            <p className="eyebrow">{copy.contactLabel[language]}</p>
            <h2 id="visit-heading">{copy.visitHeading[language]}</h2>
            {salon.isPreview && (
              <p className="section-description">{copy.visitPreview[language]}</p>
            )}
            <div className="visit-grid">
              <div className="visit-detail">
                <h3>{copy.location[language]}</h3>
                {contact.address ? (
                  <address>{contact.address[language]}</address>
                ) : (
                  <p>{copy.addressPending[language]}</p>
                )}
                {contact.mapUrl ? (
                  <a className="text-link" href={contact.mapUrl}>
                    {copy.directions[language]} <span aria-hidden="true">↗</span>
                  </a>
                ) : (
                  <p>{copy.mapPending[language]}</p>
                )}
              </div>
              <div className="visit-detail">
                <h3>{copy.openingHours[language]}</h3>
                {contact.hours.length ? (
                  <dl>
                    {contact.hours.map(({ days, time }) => (
                      <div key={days.en}>
                        <dt>{days[language]}</dt>
                        <dd>{time[language]}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p>{copy.hoursPending[language]}</p>
                )}
              </div>
              <div className="visit-detail">
                <h3>{copy.getInTouch[language]}</h3>
                {contact.phone ? (
                  <a className="text-link" href={`tel:${contact.phone.number}`}>
                    {contact.phone.display}
                  </a>
                ) : (
                  <p>{copy.phonePending[language]}</p>
                )}
                {contact.email ? (
                  <a className="text-link" href={`mailto:${contact.email}`}>
                    {contact.email}
                  </a>
                ) : (
                  <p>{copy.emailPending[language]}</p>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="shell site-footer">
        <div className="footer-brand">
          <span className="brand-mark" aria-hidden="true" />
          <span lang="en">{salon.name}</span>
          {salon.isPreview && <small>{copy.namePlaceholder[language]}</small>}
        </div>
        <a className="text-link" href="#top">
          {copy.backToTop[language]} <span aria-hidden="true">↑</span>
        </a>
      </footer>
    </>
  );
}
