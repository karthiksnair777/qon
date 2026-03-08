import { useEffect, useRef, useState } from 'react';
import './App.css';

/* ──────────────────────────────────────────────
   Frame paths
   ────────────────────────────────────────────── */
const FRAME_COUNT = 50;
const PREFIX = '/hero-animation/hf_20260308_081214_1f6c0c0a-0031-4a33-9626-dca04ac9277c_';
const framePaths = Array.from({ length: FRAME_COUNT }, (_, i) =>
  `${PREFIX}${String(i).padStart(3, '0')}.jpg`
);

/* ──────────────────────────────────────────────
   Particles (stable array so it never re-renders)
   ────────────────────────────────────────────── */
const PARTICLES = Array.from({ length: 30 }, (_, i) => ({
  id: i,
  left: `${Math.random() * 100}%`,
  size: 2 + Math.random() * 4,
  dur: `${8 + Math.random() * 15}s`,
  delay: `${Math.random() * 10}s`,
  opacity: 0.15 + Math.random() * 0.35,
}));

/* ══════════════════════════════════════════════
   APP
   ══════════════════════════════════════════════ */
export default function App() {
  /* ---------- state & refs ---------- */
  const heroRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const frameCache = useRef<HTMLImageElement[]>([]);
  const curFrame = useRef(0);

  const [textVisible, setTextVisible] = useState(false);
  const [navScrolled, setNavScrolled] = useState(false);
  const [scrollHidden, setScrollHidden] = useState(false);
  const [imagesLoaded, setImagesLoaded] = useState(false);

  /* ---------- preload images ---------- */
  useEffect(() => {
    let mounted = true;
    let loaded = 0;
    const cache: HTMLImageElement[] = [];

    framePaths.forEach((src, idx) => {
      const img = new Image();
      img.src = src;
      img.onload = img.onerror = () => {
        loaded++;
        if (loaded === FRAME_COUNT && mounted) {
          frameCache.current = cache;
          setImagesLoaded(true);
        }
      };
      cache[idx] = img;
    });

    return () => { mounted = false; };
  }, []);

  /* ---------- scroll handler ---------- */
  useEffect(() => {
    let raf = 0;

    const tick = () => {
      const container = heroRef.current;
      const imgEl = imgRef.current;
      if (!container || !imgEl) return;

      const rect = container.getBoundingClientRect();
      const scrollable = container.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;

      const scrolled = Math.max(0, -rect.top);
      const progress = Math.min(1, scrolled / scrollable);

      // frame index
      const fi = Math.min(FRAME_COUNT - 1, Math.round(progress * (FRAME_COUNT - 1)));

      if (fi !== curFrame.current) {
        curFrame.current = fi;
        // Swap the src of the <img> tag
        imgEl.src = framePaths[fi];
      }

      // hero text: visible between 35 % – 85 %
      setTextVisible(progress >= 0.35 && progress <= 0.85);
      setScrollHidden(progress > 0.12);
      setNavScrolled(window.scrollY > 60);
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    tick(); // initial

    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [imagesLoaded]);

  /* ---------- intersection observer (fade-ins) ---------- */
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) e.target.classList.add('visible');
      }),
      { threshold: 0.12 }
    );
    document
      .querySelectorAll('.fade-in,.fade-in-left,.fade-in-right,.box-card')
      .forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  /* ══════════════════════════════════════════════
     RENDER
     ══════════════════════════════════════════════ */
  return (
    <>
      {/* ── NAV ─────────────────────────────────── */}
      <nav className={`navbar${navScrolled ? ' scrolled' : ''}`} id="navbar">
        <div className="navbar__logo">Queen <span>of Nature</span></div>
        <ul className="navbar__links">
          <li><a href="#product">Collection</a></li>
          <li><a href="#inside">Inside</a></li>
          <li><a href="#story">Story</a></li>
          <li><a href="#gallery">Gallery</a></li>
          <li><a href="#cta">Shop</a></li>
        </ul>
      </nav>

      {/* ── HERO ────────────────────────────────── */}
      <div className="hero-container" ref={heroRef} id="hero">
        <section className="hero">
          {/* The scroll-controlled image (swap src) */}
          <img
            ref={imgRef}
            className="hero__sequence-img"
            src={framePaths[0]}
            alt="Queen of Nature Chocolate — cinematic animation"
            draggable={false}
          />

          <div className="hero__ambient-glow" />

          <div className="hero__particles">
            {PARTICLES.map((p) => (
              <div
                key={p.id}
                className="particle"
                style={{
                  left: p.left,
                  width: p.size,
                  height: p.size,
                  animationDuration: p.dur,
                  animationDelay: p.delay,
                  '--dur': p.dur,
                  '--opacity': p.opacity,
                } as React.CSSProperties}
              />
            ))}
          </div>

          {/* Text overlay */}
          <div className={`hero__content${textVisible ? ' visible' : ''}`}>
            <div className="hero__crown">♛</div>
            <h1 className="hero__title">
              Queen of Nature
              <span className="gold">Chocolate</span>
            </h1>
            <p className="hero__subtitle">
              Every Bite Reflects the Balance of Health and Luxury
            </p>
            <button className="hero__cta" id="hero-cta">Discover the Taste</button>
          </div>

          <div className={`hero__scroll-indicator${scrollHidden ? ' hidden' : ''}`}>
            <span>Scroll</span>
            <div className="scroll-line" />
          </div>
        </section>
      </div>

      {/* ── SEC 2 — PRODUCT EXPERIENCE ──────────── */}
      <section className="section product-experience" id="product">
        <div className="product-experience__grid">
          <div className="product-experience__image-wrapper fade-in-left">
            <img
              className="product-experience__image"
              src={framePaths[45]}
              alt="Queen of Nature premium chocolate collection"
            />
          </div>
          <div className="product-experience__content fade-in-right">
            <span className="section__label">The Collection</span>
            <h2 className="section__heading">Crafted with Nature's Finest Ingredients</h2>
            <p className="section__text">
              Each piece is a masterwork — born from the rarest cocoa beans, kissed
              by warm equatorial sunlight, and shaped by artisans who believe
              chocolate is&nbsp;not merely food, but art. We source only the purest
              natural ingredients to deliver a taste experience unlike any other.
            </p>
            <div className="product-experience__features">
              <div className="feature-item">
                <div className="feature-item__icon">🍃</div>
                <span>100 % Natural Cocoa Butter</span>
              </div>
              <div className="feature-item">
                <div className="feature-item__icon">🌿</div>
                <span>Sustainably Sourced Ingredients</span>
              </div>
              <div className="feature-item">
                <div className="feature-item__icon">✦</div>
                <span>Hand-Tempered for Perfect Snap</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SEC 3 — INSIDE THE BOX ──────────────── */}
      <section className="section inside-box" id="inside">
        <div className="fade-in" style={{ textAlign: 'center' }}>
          <span className="section__label" style={{ display: 'block' }}>Inside the Box</span>
          <h2 className="section__heading">Six Masterpieces, One Box</h2>
          <div className="section-divider" />
        </div>
        <div className="inside-box__grid">
          {[
            { icon: '🍫', title: 'No Sugar Added', text: 'Naturally sweetened with premium alternatives for guilt-free indulgence.' },
            { icon: '🌱', title: 'Natural Ingredients', text: 'Every ingredient is sourced from nature — pure, clean, and uncompromised.' },
            { icon: '✦', title: 'Premium Quality', text: 'Each bar undergoes 72 hours of conching for an unparalleled smooth finish.' },
            { icon: '🎁', title: 'Luxury Gift Box', text: 'Presented in a gold-embossed keepsake box, perfect for any occasion.' },
          ].map((c, i) => (
            <div className="box-card" key={i} style={{ transitionDelay: `${i * 0.15}s` }}>
              <div className="box-card__icon">{c.icon}</div>
              <h3 className="box-card__title">{c.title}</h3>
              <p className="box-card__text">{c.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── SEC 4 — BRAND STORY ─────────────────── */}
      <section className="section brand-story" id="story">
        <div className="brand-story__bg" />
        <div className="brand-story__content">
          <div className="fade-in" style={{ textAlign: 'center' }}>
            <span className="section__label" style={{ display: 'block' }}>Our Philosophy</span>
            <h2 className="section__heading">The Queen of Nature Experience</h2>
            <div className="section-divider" />
          </div>
          <div className="fade-in">
            <blockquote className="brand-story__quote">
              We believe luxury and nature are not opposites — they are partners.
              Queen of Nature was born from a single vision: to create chocolate
              that honours the earth, delights the senses, and elevates the everyday
              moment into something extraordinary.
            </blockquote>
          </div>
          <p className="section__text fade-in" style={{ textAlign: 'center', margin: '0 auto 40px', maxWidth: 700 }}>
            From ethically sourced cocoa farms to your table, every step of our
            process is guided by reverence for nature and an unwavering commitment
            to quality. No artificial flavours, no shortcuts — just nature's finest,
            refined to perfection.
          </p>
          <div className="brand-story__philosophy fade-in">
            <div className="philosophy-item">
              <div className="philosophy-item__number">100%</div>
              <div className="philosophy-item__label">Natural Ingredients</div>
            </div>
            <div className="philosophy-item">
              <div className="philosophy-item__number">72hr</div>
              <div className="philosophy-item__label">Conching Process</div>
            </div>
            <div className="philosophy-item">
              <div className="philosophy-item__number">0g</div>
              <div className="philosophy-item__label">Added Sugar</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SEC 5 — GALLERY ─────────────────────── */}
      <section className="section gallery" id="gallery">
        <div className="fade-in" style={{ textAlign: 'center' }}>
          <span className="section__label" style={{ display: 'block' }}>Gallery</span>
          <h2 className="section__heading">A Visual Feast</h2>
          <div className="section-divider" />
        </div>
        <div className="gallery__grid">
          {[
            { src: framePaths[5], label: 'The Unveiling' },
            { src: framePaths[15], label: 'Golden Glow' },
            { src: framePaths[25], label: 'The Rise' },
            { src: framePaths[35], label: 'Liquid Gold' },
            { src: framePaths[40], label: 'Floating Elegance' },
            { src: framePaths[48], label: 'Pure Indulgence' },
          ].map((item, i) => (
            <div className="gallery__item fade-in" key={i} style={{ transitionDelay: `${i * 0.1}s` }}>
              <img src={item.src} alt={item.label} loading="lazy" />
              <div className="gallery__item__overlay"><span>{item.label}</span></div>
            </div>
          ))}
        </div>
      </section>

      {/* ── SEC 6 — CTA ─────────────────────────── */}
      <section className="cta-section" id="cta">
        <div className="cta-section__bg" />
        <div className="cta-section__texture" />
        <div className="cta-section__content fade-in">
          <span className="section__label" style={{ textAlign: 'center', display: 'block' }}>Limited Collection</span>
          <h2 className="cta-section__heading">Experience the <span className="gold">Taste of Nature</span></h2>
          <p className="cta-section__text">Indulge in the extraordinary. Each box is a journey through nature's finest flavours.</p>
          <div className="cta-section__buttons">
            <button className="btn btn--primary" id="buy-now">Buy Now</button>
            <button className="btn btn--outline" id="contact-us">Contact Us</button>
          </div>
        </div>
      </section>

      {/* ── FOOTER ──────────────────────────────── */}
      <footer className="footer" id="footer">
        <div className="footer__content">
          <div className="footer__brand">
            <div className="footer__logo">Queen of Nature</div>
            <p className="footer__desc">Premium luxury chocolate crafted with nature's finest ingredients. Every bite is a celebration of purity and indulgence.</p>
          </div>
          <div className="footer__col">
            <h4 className="footer__col-title">Explore</h4>
            <ul>
              <li><a href="#product">Collection</a></li>
              <li><a href="#inside">Inside the Box</a></li>
              <li><a href="#story">Our Story</a></li>
              <li><a href="#gallery">Gallery</a></li>
            </ul>
          </div>
          <div className="footer__col">
            <h4 className="footer__col-title">Company</h4>
            <ul>
              <li><a href="#story">About Us</a></li>
              <li><a href="#cta">Shop</a></li>
              <li><a href="#cta">Contact</a></li>
              <li><a href="#footer">Press</a></li>
            </ul>
          </div>
          <div className="footer__col">
            <h4 className="footer__col-title">Connect</h4>
            <ul>
              <li><a href="#footer">Instagram</a></li>
              <li><a href="#footer">Facebook</a></li>
              <li><a href="#footer">Pinterest</a></li>
              <li><a href="#footer">Twitter</a></li>
            </ul>
          </div>
        </div>
        <div className="footer__bottom">
          <p className="footer__copyright">© 2026 Queen of Nature Chocolate. All rights reserved.</p>
          <div className="footer__social">
            <a href="#footer" aria-label="Instagram">✦</a>
            <a href="#footer" aria-label="Facebook">◆</a>
            <a href="#footer" aria-label="Pinterest">●</a>
          </div>
        </div>
      </footer>
    </>
  );
}
