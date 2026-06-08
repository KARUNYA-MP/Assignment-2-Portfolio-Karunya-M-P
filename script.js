/* ═══════════════════════════════════════════════════════
   KARUNYA M.P — PORTFOLIO SCRIPTS
   Accessible navigation, form validation, scroll effects,
   theme toggle (light/dark)
   ═══════════════════════════════════════════════════════ */

(function () {
    'use strict';

    // ─── DOM REFERENCES ─────────────────────────────────────
    const header = document.getElementById('site-header');
    const burger = document.getElementById('burger');
    const navLinks = document.getElementById('navLinks');
    const scrollTopBtn = document.getElementById('scrollTop');
    const contactForm = document.getElementById('contactForm');
    const themeToggle = document.getElementById('themeToggle');

    // ─── THEME TOGGLE (Light/Dark Mode) ─────────────────────
    if (themeToggle) {
        // Check for saved theme preference or default to dark
        var savedTheme = localStorage.getItem('portfolio-theme') || 'dark';
        document.documentElement.setAttribute('data-theme', savedTheme);

        themeToggle.addEventListener('click', function () {
            var currentTheme = document.documentElement.getAttribute('data-theme');
            var newTheme = currentTheme === 'dark' ? 'light' : 'dark';

            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('portfolio-theme', newTheme);

            // Update meta theme-color for mobile browsers
            var metaThemeColor = document.querySelector('meta[name="theme-color"]');
            if (metaThemeColor) {
                metaThemeColor.setAttribute('content', newTheme === 'dark' ? '#0d1117' : '#f8f7f4');
            }

            // Announce theme change for screen readers
            themeToggle.setAttribute('aria-label',
                'Switch to ' + (newTheme === 'dark' ? 'light' : 'dark') + ' theme');
        });
    }

    // ─── MOBILE NAV TOGGLE ──────────────────────────────────
    if (burger && navLinks) {
        burger.addEventListener('click', function () {
            var isOpen = navLinks.classList.toggle('open');
            burger.classList.toggle('open');
            burger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            document.body.style.overflow = isOpen ? 'hidden' : '';
        });

        // Close mobile nav when a link is clicked
        navLinks.querySelectorAll('.nl').forEach(function (link) {
            link.addEventListener('click', function () {
                navLinks.classList.remove('open');
                burger.classList.remove('open');
                burger.setAttribute('aria-expanded', 'false');
                document.body.style.overflow = '';
            });
        });

        // Close mobile nav on Escape key
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && navLinks.classList.contains('open')) {
                navLinks.classList.remove('open');
                burger.classList.remove('open');
                burger.setAttribute('aria-expanded', 'false');
                document.body.style.overflow = '';
                burger.focus();
            }
        });
    }

    // ─── HEADER SCROLL EFFECT ───────────────────────────────
    if (header) {
        var lastScroll = 0;
        window.addEventListener('scroll', function () {
            var scrollY = window.pageYOffset || document.documentElement.scrollTop;
            if (scrollY > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
            lastScroll = scrollY;
        }, { passive: true });
    }

    // ─── SCROLL TO TOP BUTTON ───────────────────────────────
    if (scrollTopBtn) {
        window.addEventListener('scroll', function () {
            if (window.pageYOffset > 400) {
                scrollTopBtn.classList.add('visible');
            } else {
                scrollTopBtn.classList.remove('visible');
            }
        }, { passive: true });

        scrollTopBtn.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // ─── SCROLL REVEAL (Intersection Observer) ──────────────
    var revealElements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
    if (revealElements.length > 0 && 'IntersectionObserver' in window) {
        var revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in-view');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

        revealElements.forEach(function (el) {
            revealObserver.observe(el);
        });
    }

    // ─── SKILL BAR ANIMATION ────────────────────────────────
    var skillRows = document.querySelectorAll('.skill-progress');
    if (skillRows.length > 0 && 'IntersectionObserver' in window) {
        var skillObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.style.width = window.getComputedStyle(entry.target.closest('.skill-row')).getPropertyValue('--w') || '50%';
                    skillObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });

        skillRows.forEach(function (bar) {
            bar.style.width = '0%';
            skillObserver.observe(bar);
        });
    }

    // ─── ACCESSIBLE CONTACT FORM VALIDATION ─────────────────
    if (contactForm) {
        var formStatus = document.getElementById('form-status');

        /**
         * Validates a single form field and sets error state
         * @param {HTMLElement} field - The input/textarea element
         * @returns {boolean} - Whether the field is valid
         */
        function validateField(field) {
            var errorEl = document.getElementById(field.id + '-error');
            var isValid = true;
            var message = '';

            if (field.required && !field.value.trim()) {
                isValid = false;
                message = field.labels[0] ? field.labels[0].textContent.replace('*', '').trim() + ' is required.' : 'This field is required.';
            } else if (field.type === 'email' && field.value.trim()) {
                var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailPattern.test(field.value.trim())) {
                    isValid = false;
                    message = 'Please enter a valid email address.';
                }
            }

            if (!isValid) {
                field.setAttribute('aria-invalid', 'true');
                if (errorEl) errorEl.textContent = message;
            } else {
                field.removeAttribute('aria-invalid');
                if (errorEl) errorEl.textContent = '';
            }

            return isValid;
        }

        // Real-time validation on blur
        var formFields = contactForm.querySelectorAll('input, textarea');
        formFields.forEach(function (field) {
            field.addEventListener('blur', function () {
                validateField(field);
            });
            // Clear error on input
            field.addEventListener('input', function () {
                if (field.getAttribute('aria-invalid') === 'true') {
                    validateField(field);
                }
            });
        });

        // Form submission
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();

            var allValid = true;
            formFields.forEach(function (field) {
                if (!validateField(field)) {
                    allValid = false;
                }
            });

            if (!allValid) {
                // Focus the first invalid field
                var firstInvalid = contactForm.querySelector('[aria-invalid="true"]');
                if (firstInvalid) firstInvalid.focus();

                if (formStatus) {
                    formStatus.textContent = 'Please fix the errors above and try again.';
                    formStatus.className = 'form-status error';
                }
                return;
            }

            // Simulate form submission success
            if (formStatus) {
                formStatus.textContent = 'Thank you! Your message has been sent successfully.';
                formStatus.className = 'form-status success';
            }

            contactForm.reset();

            // Clear success message after 5 seconds
            setTimeout(function () {
                if (formStatus) {
                    formStatus.textContent = '';
                    formStatus.className = 'form-status';
                }
            }, 5000);
        });
    }

    // ─── ACTIVE NAV LINK HIGHLIGHT (for single-page sections) ──
    var sections = document.querySelectorAll('section[id]');
    if (sections.length > 1 && 'IntersectionObserver' in window) {
        var navObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    var id = entry.target.getAttribute('id');
                    document.querySelectorAll('.nl').forEach(function (link) {
                        link.classList.remove('active');
                        var href = link.getAttribute('href');
                        if (href === '#' + id || href.endsWith('#' + id) || (id === 'home' && (href === 'index.html' || href === '/'))) {
                            link.classList.add('active');
                        }
                    });
                }
            });
        }, { threshold: 0.3, rootMargin: '-100px 0px -40% 0px' });

        sections.forEach(function (section) {
            navObserver.observe(section);
        });
    }

})();
