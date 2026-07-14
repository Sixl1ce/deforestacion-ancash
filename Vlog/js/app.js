/* ============================================================
   APP.JS — Main Application Logic
   Blog/Vlog: Deforestación en Áncash, Perú
   ============================================================ */

document.addEventListener('DOMContentLoaded', async () => {
  'use strict';

  // ==========================================
  // 1. PWA Service Worker Registration
  // ==========================================
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js')
        .then(reg => console.log('[PWA] Service Worker registered.', reg.scope))
        .catch(err => console.warn('[PWA] Service Worker registration failed:', err));
    });
  }

  // ==========================================
  // 2. Theme Toggle (Light / Dark)
  // ==========================================
  const themeToggle = document.getElementById('theme-toggle');
  const root = document.documentElement;
  
  function setTheme(theme) {
    root.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    document.dispatchEvent(new Event('theme-changed'));
  }

  // Init theme
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme) {
    setTheme(savedTheme);
  } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    setTheme('dark');
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const currentTheme = root.getAttribute('data-theme') || 'light';
      setTheme(currentTheme === 'light' ? 'dark' : 'light');
    });
  }

  // ==========================================
  // 3. Navigation & Scroll Effects
  // ==========================================
  const navbar = document.querySelector('.navbar');
  const progressBar = document.getElementById('reading-progress');
  const backToTopBtn = document.getElementById('back-to-top');

  function handleScroll() {
    const scrollY = window.scrollY;
    
    // Navbar glass effect
    if (scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Back to top button
    if (scrollY > 500) {
      backToTopBtn.classList.add('visible');
    } else {
      backToTopBtn.classList.remove('visible');
    }

    // Reading progress
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    if (progressBar && docHeight > 0) {
      const scrolled = (scrollY / docHeight) * 100;
      progressBar.style.width = `${scrolled}%`;
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // init

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Mobile Menu Toggle
  const menuToggle = document.querySelector('.navbar__toggle');
  const navLinks = document.querySelector('.navbar__links');
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', isOpen);
    });

    // Close menu on link click
    navLinks.querySelectorAll('.navbar__link').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Active Nav Link based on scroll position
  const sections = document.querySelectorAll('section[id]');
  const navItems = document.querySelectorAll('.navbar__link');

  const navObserverOptions = {
    rootMargin: '-20% 0px -80% 0px'
  };

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navItems.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${entry.target.id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }, navObserverOptions);

  sections.forEach(section => navObserver.observe(section));

  // ==========================================
  // 4. Scroll Reveal Animations (Aesthetic)
  // ==========================================
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
  
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // Only animate once
      }
    });
  }, {
    rootMargin: '0px 0px -10% 0px',
    threshold: 0.1
  });

  revealElements.forEach(el => revealObserver.observe(el));


  // ==========================================
  // 5. Dynamic Content (News & Facts)
  // ==========================================
  async function loadDynamicContent() {
    try {
      // Load News
      const news = await DataProvider.getNews();
      const newsContainer = document.getElementById('news-container');
      
      if (newsContainer && news && news.length > 0) {
        newsContainer.innerHTML = news.slice(0, 3).map(item => `
          <a href="${item.sourceUrl}" target="_blank" rel="noopener noreferrer" class="news-card" style="opacity: 1; transform: none; visibility: visible;">
            <div class="news-card__date">${new Date(item.date).toLocaleDateString('es-PE', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
            <h3 class="news-card__title">${item.title}</h3>
            <p class="news-card__summary">${item.summary}</p>
            <span class="news-card__source">Leer en ${item.source} <span>→</span></span>
          </a>
        `).join('');
      }

      // Load Random Fact
      const factBox = document.getElementById('curiosity-fact');
      const factSource = document.getElementById('curiosity-source');
      const nextFactBtn = document.getElementById('next-fact-btn');

      async function showRandomFact() {
        const fact = await DataProvider.getRandomFact();
        if (fact && factBox) {
          // Add a simple fade animation
          factBox.style.opacity = '0';
          setTimeout(() => {
            factBox.textContent = fact.fact;
            if (factSource) factSource.textContent = `Fuente: ${fact.source}`;
            factBox.style.opacity = '1';
          }, 300);
        }
      }

      if (nextFactBtn) {
        nextFactBtn.addEventListener('click', showRandomFact);
      }
      
      // Init first fact
      showRandomFact();

    } catch (e) {
      console.warn('[App] Failed to load dynamic content:', e);
    }
  }


  // ==========================================
  // 6. FAQ Accordion
  // ==========================================
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const question = item.querySelector('.faq-item__question');
    question.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      
      // Close all other items (optional, remove if you want multiple open)
      faqItems.forEach(faq => {
        faq.classList.remove('open');
        faq.querySelector('.faq-item__question').setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        item.classList.add('open');
        question.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // ==========================================
  // 7. Lightbox Gallery
  // ==========================================
  const lightbox = document.getElementById('lightbox');
  if (lightbox) {
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxClose = document.getElementById('lightbox-close');
    const galleryItems = document.querySelectorAll('.gallery-item');

    galleryItems.forEach(item => {
      item.addEventListener('click', () => {
        const img = item.querySelector('img');
        const caption = item.querySelector('.gallery-item__caption');
        
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        if (caption) lightboxCaption.textContent = caption.textContent;
        
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden'; // prevent background scrolling
      });
    });

    const closeLightbox = () => {
      lightbox.classList.remove('open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      setTimeout(() => { lightboxImg.src = ''; }, 300); // clear src after transition
    };

    lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('open')) closeLightbox();
    });
  }


  // ==========================================
  // 8. Initialize Modules
  // ==========================================
  if (typeof SiteSearch !== 'undefined') SiteSearch.init();
  if (typeof ComparisonSlider !== 'undefined') ComparisonSlider.init();
  if (typeof InteractiveMaps !== 'undefined') InteractiveMaps.init();
  if (typeof DataCharts !== 'undefined') DataCharts.init();
  
  loadDynamicContent();

});
