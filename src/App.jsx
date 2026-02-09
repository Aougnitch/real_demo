import React, { useEffect, useState } from "react";

const propertyData = [
  {
    title: "Lumière Duplex Residences",
    desc: "Two-story luxury apartments with sunlit living spaces, private terraces, and curated amenities.",
    imgLeft: "photo-1556909114-f6e7ad7d3136",
    imgMain: "photo-1522708323590-d24dbb6b0267",
    imgRight: "photo-1512917774080-9991f1c4c750",
  },
  {
    title: "Noir Penthouse Collection",
    desc: "Skyline views, private elevator access, and bespoke interiors crafted for quiet prestige.",
    imgLeft: "photo-1513584684374-8bab748fbf90",
    imgMain: "photo-1600585154340-be6161a56a0c",
    imgRight: "photo-1507089947368-19c1da9775ae",
  },
  {
    title: "Coastal Sanctuary Villas",
    desc: "Waterfront living with expansive glazing, calm textures, and resort-level privacy.",
    imgLeft: "photo-1505691938895-1758d7feb511",
    imgMain: "photo-1522708323590-d24dbb6b0267",
    imgRight: "photo-1502672023488-70e25813eb80",
  },
];

function App() {
  const [projectIndex, setProjectIndex] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Loading animation - fade out after 3 seconds
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Reveal animations (your existing pattern)
    const observerOptions = { threshold: 0.15, rootMargin: "0px 0px -120px 0px" };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add("show"));
    }, observerOptions);

    document.querySelectorAll(".reveal-item").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    // Parallax scroll effect - optimized for performance
    let animationId;
    let lastScrollY = 0;
    const parallaxElements = [];

    // Collect parallax elements once
    document.querySelectorAll("[data-parallax]").forEach((el) => {
      const depth = parseFloat(el.dataset.parallax) || 0.5;
      parallaxElements.push({ el, depth, lastOffset: 0 });
    });

    const updateParallax = () => {
      const scrollY = window.scrollY;
      
      parallaxElements.forEach(({ el, depth, lastOffset }) => {
        // Simple parallax: offset increases with scroll, scaled by depth
        const offset = scrollY * depth * 0.3;
        
        // Only update if value changed significantly (avoid excessive redraws)
        if (Math.abs(offset - lastOffset) > 0.5) {
          el.style.transform = `translateY(${offset}px)`;
          lastOffset = offset;
        }
      });
    };

    const handleScroll = () => {
      cancelAnimationFrame(animationId);
      animationId = requestAnimationFrame(updateParallax);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      cancelAnimationFrame(animationId);
    };
  }, []);

  useEffect(() => {
    // Stat count-up animation
    const statsSection = document.getElementById("stats");
    if (!statsSection) return;

    let hasAnimated = false;

    const observerStats = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          hasAnimated = true;
          animateStatNumbers();
        }
      },
      { threshold: 0.3 }
    );

    observerStats.observe(statsSection);

    const animateStatNumbers = () => {
      const statElements = document.querySelectorAll(".elyse-stat-big");

      statElements.forEach((el) => {
        const text = el.textContent;
        let finalValue, suffix;

        // Parse different stat formats
        if (text.includes("k")) {
          finalValue = 150;
          suffix = "k";
        } else if (text.includes("%")) {
          finalValue = 60;
          suffix = "%";
        } else if (text === "30") {
          finalValue = 30;
          suffix = "";
        } else if (text === "24/7") {
          // Special case for 24/7 - don't animate
          return;
        }

        let currentValue = 0;
        const duration = 1000; // 1 second
        const startTime = Date.now();

        const animate = () => {
          const elapsed = Date.now() - startTime;
          const progress = Math.min(elapsed / duration, 1);

          // Easing function for smooth animation
          const easeOutQuad = 1 - (1 - progress) * (1 - progress);
          currentValue = Math.floor(finalValue * easeOutQuad);

          if (text.includes("%")) {
            el.textContent = currentValue + suffix;
          } else if (text.includes("k")) {
            el.textContent = currentValue + suffix;
          } else {
            el.textContent = currentValue;
          }

          if (progress < 1) {
            requestAnimationFrame(animate);
          }
        };

        animate();
      });
    };

    return () => observerStats.disconnect();
  }, []);

  useEffect(() => {
    // Projects scroll-wheel image cycling
    const projectsSection = document.getElementById("projects");
    if (!projectsSection) return;

    let isProjectsInView = false;
    let wheelTimeout;
    let lastChangeTime = 0;
    const CHANGE_COOLDOWN = 600; // Match CSS animation duration

    const observerProjects = new IntersectionObserver(
      ([entry]) => {
        isProjectsInView = entry.isIntersecting;
      },
      { threshold: 0.5 }
    );

    observerProjects.observe(projectsSection);

    const handleWheel = (e) => {
      if (!isProjectsInView) return;

      const now = Date.now();
      if (now - lastChangeTime < CHANGE_COOLDOWN) return; // Cooldown not finished

      const atLastImage = projectIndex === propertyData.length - 1;
      const atFirstImage = projectIndex === 0;

      // Calculate scroll direction - now using horizontal (deltaX)
      const scrollRight = e.deltaX > 0;
      const scrollLeft = e.deltaX < 0;

      // If at last image and scrolling right, allow normal scroll
      if (atLastImage && scrollRight) return;
      // If at first image and scrolling left, allow normal scroll
      if (atFirstImage && scrollLeft) return;

      // Otherwise, prevent default and cycle images
      e.preventDefault();

      lastChangeTime = now;
      clearTimeout(wheelTimeout);

      if (scrollRight && projectIndex < propertyData.length - 1) {
        setProjectIndex((prev) => prev + 1);
      } else if (scrollLeft && projectIndex > 0) {
        setProjectIndex((prev) => prev - 1);
      }

      // Allow normal scrolling again after 1.2s of inactivity
      wheelTimeout = setTimeout(() => {
        isProjectsInView = false;
      }, 1200);
    };

    window.addEventListener("wheel", handleWheel, { passive: false });

    return () => {
      window.removeEventListener("wheel", handleWheel);
      observerProjects.disconnect();
      clearTimeout(wheelTimeout);
    };
  }, [projectIndex, propertyData.length]);

  const activeProject = propertyData[projectIndex];

  return (
    <div className="min-h-screen elyse-shell">
      {/* Loading Screen */}
      {isLoading && (
        <div className="elyse-loading-screen">
          <div className="elyse-loading-content">
            <h1 className="elyse-loading-text">Legacy</h1>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="elyse-header">
        <div className="elyse-container elyse-header-inner">
          <div className="elyse-brand">Legacy</div>
          
          {/* Desktop Navigation */}
          <nav className="elyse-nav elyse-nav-desktop">
            <a href="#about">About</a>
            <a href="#stats">Stats</a>
            <a href="#projects">Projects</a>
            <a href="#beliefs">Beliefs</a>
            <a href="#amenities">Amenities</a>
            <a className="elyse-pill" href="#contact">Book a visit</a>
          </nav>

          {/* Mobile Hamburger Button */}
          <button 
            className="elyse-hamburger"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <span className={`elyse-hamburger-line ${mobileMenuOpen ? 'open' : ''}`}></span>
            <span className={`elyse-hamburger-line ${mobileMenuOpen ? 'open' : ''}`}></span>
            <span className={`elyse-hamburger-line ${mobileMenuOpen ? 'open' : ''}`}></span>
          </button>
        </div>

        {/* Mobile Navigation Menu */}
        <nav className={`elyse-nav elyse-nav-mobile ${mobileMenuOpen ? 'open' : ''}`}>
          <a href="#about" onClick={() => setMobileMenuOpen(false)}>About</a>
          <a href="#stats" onClick={() => setMobileMenuOpen(false)}>Stats</a>
          <a href="#projects" onClick={() => setMobileMenuOpen(false)}>Projects</a>
          <a href="#beliefs" onClick={() => setMobileMenuOpen(false)}>Beliefs</a>
          <a href="#amenities" onClick={() => setMobileMenuOpen(false)}>Amenities</a>
          <a className="elyse-pill" href="#contact" onClick={() => setMobileMenuOpen(false)}>Book a visit</a>
        </nav>
      </header>

      {/* HERO (big overlay type + right copy) */}
      <section id="home" className="elyse-hero">
        <div className="elyse-hero-bg"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=2200&auto=format&fit=crop)",
          }}
        />
        <div className="elyse-hero-scrim" />

        <div className="elyse-container elyse-hero-inner">
          <div className="elyse-hero-word reveal-item">LEGACY</div>

          <div className="elyse-hero-copy reveal-item" style={{ transitionDelay: "120ms" }}>
            <div className="elyse-kicker">HOLISTIC LUXURY</div>
            <div className="elyse-kicker">IMPERFECT HARMONY</div>
            <p className="elyse-body">
              Welcome to Legacy Residence, where timeless design, wellness-focused living, and cultural
              enrichment converge in effortless calm.
            </p>
            <div className="elyse-hero-actions">
              <a className="elyse-pill" href="#projects">Explore</a>
              <a className="elyse-link" href="#about">Learn more</a>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT (left stacked headline + center image + right copy) */}
      <section id="about" className="elyse-section elyse-about">
        <div className="elyse-container elyse-about-grid">
          <div className="elyse-about-left reveal-item">
            <div className="elyse-section-tag">(ABOUT)</div>
            <h2 className="elyse-stack">
              TIMELESS<br />
              DESIGN.<br />
              WELLNESS-<br />
              FOCUSED<br />
              LIVING.
            </h2>
          </div>

          <div className="elyse-about-image reveal-item" style={{ transitionDelay: "120ms" }}>
            <img
              alt="interior"
              src="https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=1200&auto=format&fit=crop"
            />
          </div>

          <div className="elyse-about-right reveal-item" style={{ transitionDelay: "220ms" }}>
            <p className="elyse-body">
              Every element of Legacy Residence reflects a commitment to excellence. From serene interiors to
              thoughtfully curated amenities, the experience is designed for quiet elevation.
            </p>
            <p className="elyse-body">
              Whether you're seeking a retreat, a cultural hub, or a space that supports growth—Legacy offers it all.
            </p>
            <a className="elyse-pill" href="#beliefs">Learn more</a>
          </div>
        </div>
      </section>

      {/* STATS (floating typography) */}
      <section id="stats" className="elyse-section elyse-stats">
        <div className="elyse-container elyse-stats-stage reveal-item">
          <div className="elyse-stat s1">
            <h3 className="elyse-stat-big">150k</h3>
            <div className="elyse-stat-sub">
              <span className="elyse-italic">sq. ft.</span>
            </div>
            <p className="elyse-mini">of meticulously designed living space.</p>
          </div>

          <div className="elyse-stat s2">
            <h3 className="elyse-stat-big">60<span className="elyse-italic">%</span></h3>
            <div className="elyse-stat-sub"></div>
            <p className="elyse-mini">green spaces for tranquility &amp; wellness.</p>
          </div>

          <div className="elyse-stat s3">
            <h3 className="elyse-stat-big">30</h3>
            <div className="elyse-stat-sub"></div>
            <p className="elyse-mini">exclusive residences, tailored for comfort &amp; elegance.</p>
          </div>

          <div className="elyse-stat s4">
            <h3 className="elyse-stat-big">24/7</h3>
            <div className="elyse-stat-sub"></div>
            <p className="elyse-mini">concierge services, meeting every need effortlessly.</p>
          </div>

          
        </div>
      </section>

      {/* PROJECTS (3-panel images + huge centered title + pager) */}
      <section id="projects" className="elyse-section elyse-projects">
        <div className="elyse-container">
          <div className="elyse-projects-top">
            <div className="elyse-section-tag">(OUR PROJECTS)</div>
            <div className="elyse-pager">
              {propertyData.map((_, i) => (
                <button
                  key={i}
                  className={`elyse-dot ${i === projectIndex ? "active" : ""}`}
                  onClick={() => setProjectIndex(i)}
                  aria-label={`Project ${i + 1}`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="elyse-projects-stage reveal-item">
            <div className="elyse-triptych">
              <div className="elyse-panel">
                <img
                  alt="left"
                  src={`https://images.unsplash.com/${activeProject.imgLeft}?q=80&w=900&auto=format&fit=crop`}
                />
              </div>
              <div className="elyse-panel main">
                <img
                  alt="main"
                  src={`https://images.unsplash.com/${activeProject.imgMain}?q=80&w=1200&auto=format&fit=crop`}
                />
              </div>
              <div className="elyse-panel">
                <img
                  alt="right"
                  src={`https://images.unsplash.com/${activeProject.imgRight}?q=80&w=900&auto=format&fit=crop`}
                />
              </div>
            </div>

            <div className="elyse-projects-title">{activeProject.title}</div>

            <div className="elyse-projects-footer">
              <p className="elyse-mini">{activeProject.desc}</p>
              <a className="elyse-pill" href="#contact">Learn more</a>
            </div>
          </div>
        </div>
      </section>

      {/* BELIEFS (split image left + right copy + big overlay title) */}
      <section id="beliefs" className="elyse-section elyse-beliefs">
        <div className="elyse-container">
          <div className="elyse-beliefs-top">
            <div className="elyse-section-tag">(OUR BELIEFS)</div>
          </div>

          <div className="elyse-beliefs-grid reveal-item">
            <div className="elyse-beliefs-image">
              <img
                alt="beliefs"
                src="https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?q=80&w=1600&auto=format&fit=crop"
              />
            </div>

            <div className="elyse-beliefs-copy">
              <p className="elyse-body">
                To inspire and nurture an elevated lifestyle that harmonizes beauty, wellness, and cultural connection—
                creating a sanctuary that feels like home.
              </p>
              <a className="elyse-pill" href="#contact">Book a visit</a>
            </div>

            <div className="elyse-beliefs-title">A VISION OF INSPIRED LIVING</div>
          </div>
        </div>
      </section>

      {/* VALUES (background image + glass cards overlay) */}
      <section className="elyse-section elyse-values">
        <div
          className="elyse-values-bg"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=2200&auto=format&fit=crop)",
          }}
        />
        <div className="elyse-values-scrim" />

        <div className="elyse-container elyse-values-inner">
          <div className="elyse-values-grid reveal-item">
            <div className="elyse-glass">
              <div className="elyse-card-title">HOLISTIC<br />WELL-BEING</div>
              <div className="elyse-mini">Spaces designed to nurture the mind, body, and soul.</div>
            </div>

            <div className="elyse-glass">
              <div className="elyse-card-title">DISCRETION &amp;<br />EXCLUSIVITY</div>
              <div className="elyse-mini">Privacy and personal growth at the forefront.</div>
            </div>

            <div className="elyse-glass">
              <div className="elyse-card-title">CULTURAL<br />ENRICHMENT</div>
              <div className="elyse-mini">Celebrate local artistry, history, and traditions.</div>
            </div>

            <div className="elyse-glass">
              <div className="elyse-card-title">COMMUNITY &amp;<br />CONNECTION</div>
              <div className="elyse-mini">A welcoming environment that fosters relationships.</div>
            </div>

            <div className="elyse-glass">
              <div className="elyse-card-title">SUSTAINABLE<br />ELEGANCE</div>
              <div className="elyse-mini">Luxury that respects our environment.</div>
            </div>
          </div>
        </div>
      </section>

      {/* AMENITIES (text left + big bg right + overlapping photo) */}
      <section id="amenities" className="elyse-section elyse-amenities">
        <div className="elyse-container elyse-amenities-grid reveal-item">
          <div className="elyse-amenities-left">
            <h2 className="elyse-stack small">
              WELLNESS-<br />
              CENTERED<br />
              AMENITIES
            </h2>
            <p className="elyse-mini">
              From private fitness studios to guided meditation sessions, our amenities are designed to enhance your
              well-being and foster harmony.
            </p>
            <a className="elyse-pill" href="#contact">Learn more</a>
          </div>

          <div
            className="elyse-amenities-right"
            style={{
              backgroundImage:
                "url(https://images.unsplash.com/photo-1523413651479-597eb2da0ad6?q=80&w=2200&auto=format&fit=crop)",
            }}
          >
            
          </div>
        </div>
      </section>

      {/* CONTACT (keep yours but restyled wrapper) */}
      <section id="contact" className="elyse-section elyse-contact">
        <div className="elyse-container">
          <h2 className="elyse-title reveal-item">Contact</h2>
          <div className="elyse-contact-grid">
            <div className="elyse-form reveal-item" style={{ transitionDelay: "120ms" }}>
              <form className="elyse-form-grid">
                <input type="text" placeholder="Name" />
                <input type="email" placeholder="Email" />
                <textarea placeholder="Message" rows="4" />
                <button type="submit" className="elyse-pill full">Send message</button>
              </form>
            </div>

            <div className="elyse-contact-info reveal-item" style={{ transitionDelay: "220ms" }}>
              <div className="elyse-info-block">
                <h3 className="elyse-info-title">Visit Us</h3>
                <p className="elyse-body">Legacy Realestate<br />123 Luxury Boulevard<br />Metropolitan City, MC 12345</p>
              </div>
              
              <div className="elyse-info-block">
                <h3 className="elyse-info-title">Get In Touch</h3>
                <p className="elyse-body">Phone: +1 (555) 123-4567<br />Email: info@legacyrealestate.com<br />Hours: 9 AM - 6 PM</p>
              </div>

              <div className="elyse-info-block">
                <h3 className="elyse-info-title">Follow Us</h3>
                <p className="elyse-body">Instagram<br />Facebook<br />LinkedIn</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="elyse-footer">
        <div className="elyse-container">© {new Date().getFullYear()} Legacy. All rights reserved.</div>
      </footer>
    </div>
  );
}

export default App;
