/**
 * imagecon - Main JS Module
 * Handles Global UI elements: Header, Footer, Dark Mode, Mobile Hamburger Navigation.
 * This is loaded on every page to inject header/footer and handle global states.
 */

(function () {
  'use strict';

  // --- HTML TEMPLATES ---

  const HEADER_HTML = `
  <header class="header" id="site-header">
    <div class="container">
      <nav class="nav" role="navigation" aria-label="Main Navigation" style="display: flex; align-items: center; justify-content: space-between; width: 100%; height: 100%;">
        <a href="/" class="nav-logo" aria-label="imagecon home">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="logo-icon" style="width: 32px; height: 32px; color: var(--primary);">
            <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
            <circle cx="12" cy="13" r="3" />
          </svg>
          <span class="logo-text" style="font-weight: 800; font-size: 1.25rem;">image<span class="logo-accent" style="color: var(--primary);">con</span></span>
        </a>
        <ul class="nav-links" role="list">
          <li><a href="/" class="nav-link">Home</a></li>
          <li><a href="/tools/image-compressor/" class="nav-link">Compress</a></li>
          <li><a href="/tools/image-resizer/" class="nav-link">Resize</a></li>
          <li><a href="/tools/image-converter/" class="nav-link">Convert</a></li>
          <li><a href="/articles/" class="nav-link">Blog</a></li>
          <li><a href="/about.html" class="nav-link">About</a></li>
        </ul>
        <div class="nav-actions" style="display: flex; align-items: center; gap: var(--space-4);">
          <button class="dark-mode-toggle" id="darkModeToggle" aria-label="Toggle dark mode" style="background: none; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; padding: 8px; width: 44px; height: 44px; color: var(--text-dark); border-radius: 50%; hover: background-color: var(--border);">
            <!-- Sun Icon -->
            <svg id="sunIcon" class="hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width: 20px; height: 20px;">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
            </svg>
            <!-- Moon Icon -->
            <svg id="moonIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width: 20px; height: 20px;">
              <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z" />
            </svg>
          </button>
          <a href="/tools/image-compressor/" class="nav-cta">
            Try Free →
          </a>
          <button class="hamburger" id="hamburger" aria-label="Open menu" aria-expanded="false">
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </nav>
    </div>
    <!-- Mobile Menu Overlay -->
    <div class="mobile-menu" id="mobileMenu" role="dialog" aria-label="Mobile Navigation">
      <div class="mobile-menu-header" style="display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-6);">
        <a href="/" class="nav-logo" aria-label="imagecon home">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="width: 32px; height: 32px; color: var(--primary);">
            <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
            <circle cx="12" cy="13" r="3" />
          </svg>
          <span class="logo-text" style="font-weight: 800; font-size: 1.25rem;">image<span class="logo-accent" style="color: var(--primary);">con</span></span>
        </a>
        <button class="mobile-close" id="mobileClose" aria-label="Close menu" style="background: none; border: none; font-size: 1.5rem; cursor: pointer; color: var(--text-dark); padding: 8px;">✕</button>
      </div>
      <ul class="mobile-nav-links" role="list" style="list-style: none; display: flex; flex-direction: column; gap: var(--space-4);">
        <li><a href="/" class="nav-link">Home</a></li>
        <li><a href="/tools/image-compressor/" class="nav-link">Compress Images</a></li>
        <li><a href="/tools/image-resizer/" class="nav-link">Resize Images</a></li>
        <li><a href="/tools/image-converter/" class="nav-link">Convert Images</a></li>
        <li><a href="/articles/" class="nav-link">Blog & Guides</a></li>
        <li><a href="/about.html" class="nav-link">About Us</a></li>
      </ul>
      <a href="/tools/image-compressor/" class="btn-primary mobile-cta" style="margin-top: auto; text-align: center; width: 100%;">
        Start Compressing — It's Free
      </a>
    </div>
  </header>
  `;

  const FOOTER_HTML = `
  <footer class="footer" role="contentinfo">
    <div class="container">
      <div class="footer-grid">
        <!-- Column 1: Brand -->
        <div class="footer-brand" style="display: flex; flex-direction: column; gap: var(--space-4);">
          <a href="/" class="footer-logo" style="display: flex; align-items: center; gap: var(--space-2); color: #FFFFFF; font-weight: 800; font-size: 1.5rem;">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="width: 32px; height: 32px; color: var(--primary);">
              <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
              <circle cx="12" cy="13" r="3" />
            </svg>
            <span class="logo-text">image<span class="logo-accent" style="color: var(--primary);">con</span></span>
          </a>
          <p class="footer-tagline">
            The world's fastest free image compressor. Your images never leave your device.
          </p>
          <div class="footer-social" style="display: flex; gap: var(--space-4);">
            <a href="https://twitter.com/imagecon" class="social-link" target="_blank" rel="noopener noreferrer" aria-label="Twitter" style="color: #94A3B8; transition: color 0.2s;">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width: 20px; height: 20px;">
                <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
              </svg>
            </a>
            <a href="https://github.com/imagecon" class="social-link" target="_blank" rel="noopener noreferrer" aria-label="GitHub" style="color: #94A3B8; transition: color 0.2s;">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width: 20px; height: 20px;">
                <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
              </svg>
            </a>
          </div>
        </div>
        
        <!-- Column 2: Top Tools -->
        <div>
          <h3 class="footer-heading">Top Tools</h3>
          <ul class="footer-links" role="list">
            <li><a href="/tools/image-compressor/" class="footer-link">Image Compressor</a></li>
            <li><a href="/tools/image-resizer/" class="footer-link">Image Resizer</a></li>
            <li><a href="/tools/remove-background/" class="footer-link">Remove Background</a></li>
            <li><a href="/tools/webp-converter/" class="footer-link">WebP Converter</a></li>
            <li><a href="/tools/heic-to-jpg/" class="footer-link">HEIC to JPG</a></li>
            <li><a href="/tools/crop-image/" class="footer-link">Image Cropper</a></li>
            <li><a href="/tools/jpg-to-png/" class="footer-link">JPG to PNG</a></li>
            <li><a href="/tools/png-to-jpg/" class="footer-link">PNG to JPG</a></li>
          </ul>
        </div>
        
        <!-- Column 3: Articles -->
        <div>
          <h3 class="footer-heading">Popular Guides</h3>
          <ul class="footer-links" role="list">
            <li><a href="/articles/how-to-compress-images/" class="footer-link">How to Compress Images</a></li>
            <li><a href="/articles/jpg-vs-png-vs-webp/" class="footer-link">JPG vs PNG vs WebP</a></li>
            <li><a href="/articles/image-seo-guide/" class="footer-link">Image SEO Guide</a></li>
            <li><a href="/articles/passport-photo-guide/" class="footer-link">Passport Photo Guide</a></li>
            <li><a href="/articles/remove-background-free/" class="footer-link">Remove Background Free</a></li>
            <li><a href="/articles/best-image-compressors/" class="footer-link">Best Image Compressors</a></li>
          </ul>
        </div>
        
        <!-- Column 4: Company -->
        <div>
          <h3 class="footer-heading">Company</h3>
          <ul class="footer-links" role="list">
            <li><a href="/about.html" class="footer-link">About Us</a></li>
            <li><a href="/contact.html" class="footer-link">Contact</a></li>
            <li><a href="/privacy.html" class="footer-link">Privacy Policy</a></li>
            <li><a href="/terms.html" class="footer-link">Terms of Service</a></li>
            <li><a href="/sitemap.xml" class="footer-link">Sitemap</a></li>
          </ul>
        </div>
      </div>
      
      <div class="footer-bottom">
        <p class="footer-copyright">
          © 2026 imagecon. No images stored. Ever. All processing happens in your browser.
        </p>
        <div class="footer-badges" style="display: flex; gap: var(--space-4); margin-top: var(--space-2);">
          <span style="font-size: var(--font-small); background-color: #1e293b; color: #f1f5f9; padding: 4px 12px; border-radius: var(--radius-badge);">🔒 100% Private</span>
          <span style="font-size: var(--font-small); background-color: #1e293b; color: #f1f5f9; padding: 4px 12px; border-radius: var(--radius-badge);">⚡ Lightning Fast</span>
          <span style="font-size: var(--font-small); background-color: #1e293b; color: #f1f5f9; padding: 4px 12px; border-radius: var(--radius-badge);">🆓 Always Free</span>
        </div>
      </div>
    </div>
  </footer>
  `;

  // --- FUNCTIONS ---

  function injectHeader() {
    const parent = document.body;
    if (parent && !document.getElementById('site-header')) {
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = HEADER_HTML.trim();
      parent.insertBefore(tempDiv.firstChild, parent.firstChild);
    }
  }

  function injectFooter() {
    const parent = document.body;
    if (parent && !document.querySelector('.footer')) {
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = FOOTER_HTML.trim();
      parent.appendChild(tempDiv.firstChild);
    }
  }

  function initDarkMode() {
    const toggleBtn = document.getElementById('darkModeToggle');
    if (!toggleBtn) return;

    const sunIcon = document.getElementById('sunIcon');
    const moonIcon = document.getElementById('moonIcon');

    // Check localStorage or system preference
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = savedTheme === 'dark' || (!savedTheme && systemPrefersDark);

    function applyTheme(dark) {
      if (dark) {
        document.documentElement.setAttribute('data-theme', 'dark');
        sunIcon?.classList.remove('hidden');
        moonIcon?.classList.add('hidden');
        localStorage.setItem('theme', 'dark');
      } else {
        document.documentElement.removeAttribute('data-theme');
        sunIcon?.classList.add('hidden');
        moonIcon?.classList.remove('hidden');
        localStorage.setItem('theme', 'light');
      }
    }

    applyTheme(isDark);

    toggleBtn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      applyTheme(currentTheme !== 'dark');
    });
  }

  function initHamburger() {
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileClose = document.getElementById('mobileClose');

    if (!hamburger || !mobileMenu) return;

    function openMenu() {
      hamburger.classList.add('open');
      hamburger.setAttribute('aria-expanded', 'true');
      mobileMenu.classList.add('open');
      document.body.style.overflow = 'hidden'; // Stop background scrolling
    }

    function closeMenu() {
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
    }

    hamburger.addEventListener('click', () => {
      const isOpen = hamburger.classList.contains('open');
      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    if (mobileClose) {
      mobileClose.addEventListener('click', closeMenu);
    }

    // Close menu when clicking outside mobile menu content
    mobileMenu.addEventListener('click', (e) => {
      if (e.target === mobileMenu) {
        closeMenu();
      }
    });
  }

  function initStickyHeader() {
    const header = document.getElementById('site-header');
    if (!header) return;

    window.addEventListener('scroll', () => {
      if (window.scrollY > 20) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    });
  }

  function setActiveNavLink() {
    const pathname = window.location.pathname;
    const navLinks = document.querySelectorAll('.nav-links .nav-link, .mobile-nav-links .nav-link');

    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      // Exact match or matches subpage path patterns
      if (pathname === href || (href !== '/' && pathname.startsWith(href))) {
        link.classList.add('active');
        link.style.color = 'var(--primary)';
        link.style.fontWeight = 'var(--weight-semibold)';
      } else {
        link.classList.remove('active');
      }
    });
  }

  function initAll() {
    injectHeader();
    injectFooter();
    initDarkMode();
    initHamburger();
    initStickyHeader();
    setActiveNavLink();
  }

  // Run immediately on page load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }

})();
