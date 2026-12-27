document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. Dynamic Year
    const yearEl = document.getElementById('currentYear');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    // 2. Typing Role Effect
    const typedRoleEl = document.getElementById('typedRole');
    const roles = [
        'AI & Machine Learning Engineer',
        'NLP & Deep Learning Builder',
        'MLOps & FastAPI Developer',
        'Data Science Specialist'
    ];

    if (typedRoleEl && !prefersReducedMotion) {
        let roleIndex = 0;
        let charIndex = roles[0].length;
        let isDeleting = false;

        const tick = () => {
            const current = roles[roleIndex];
            if (isDeleting) {
                charIndex--;
                typedRoleEl.textContent = current.slice(0, charIndex);
            } else {
                charIndex++;
                typedRoleEl.textContent = current.slice(0, charIndex);
            }

            let delay = isDeleting ? 34 : 62;

            if (!isDeleting && charIndex === current.length) {
                delay = 2100;
                isDeleting = true;
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                roleIndex = (roleIndex + 1) % roles.length;
                delay = 360;
            }

            window.setTimeout(tick, delay);
        };

        window.setTimeout(() => {
            isDeleting = true;
            tick();
        }, 2200);
    }

    // 3. Mobile Navigation Drawer
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');

    const closeMenu = () => {
        if (!menuToggle || !navLinks) return;
        menuToggle.classList.remove('open');
        navLinks.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
    };

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            const isOpen = navLinks.classList.toggle('open');
            menuToggle.classList.toggle('open', isOpen);
            menuToggle.setAttribute('aria-expanded', String(isOpen));
        });

        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', closeMenu);
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeMenu();
        });
    }

    // 4. Scroll Progress, Navbar State & Active Section Spy
    const navbar = document.getElementById('navbar');
    const scrollProgress = document.getElementById('scrollProgress');
    const sections = document.querySelectorAll('main section[id]');
    const navItems = document.querySelectorAll('.nav-links a[href^="#"]');

    const handleScroll = () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (scrollProgress && docHeight > 0) {
            scrollProgress.style.width = `${Math.min(100, (scrollTop / docHeight) * 100)}%`;
        }

        if (navbar) {
            navbar.classList.toggle('scrolled', scrollTop > 40);
        }

        let currentId = 'home';
        sections.forEach(section => {
            const top = section.offsetTop - 160;
            if (scrollTop >= top) {
                currentId = section.getAttribute('id');
            }
        });

        if (window.innerHeight + scrollTop >= document.documentElement.scrollHeight - 40) {
            currentId = 'contact';
        }

        navItems.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
        });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    // 5. Scroll Reveal Animations (with safe fallback)
    const revealEls = document.querySelectorAll('.reveal');
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        revealEls.forEach(el => el.classList.add('visible'));
    } else {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -30px 0px'
        });

        revealEls.forEach(el => revealObserver.observe(el));

        // Immediately reveal hero items in viewport on initial load
        window.requestAnimationFrame(() => {
            revealEls.forEach(el => {
                const rect = el.getBoundingClientRect();
                if (rect.top < window.innerHeight * 0.96) {
                    el.classList.add('visible');
                }
            });
        });
    }

    // 6. Subtle Animated Counters for Integer Stats
    const counterEls = document.querySelectorAll('.stat-value[data-target]');
    if (!prefersReducedMotion && 'IntersectionObserver' in window) {
        const counterObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                const target = Number(el.dataset.target);
                const suffix = el.dataset.suffix || '';
                const duration = 900;
                const start = performance.now();

                const animate = (now) => {
                    const progress = Math.min((now - start) / duration, 1);
                    const eased = 1 - Math.pow(1 - progress, 3);
                    const val = Math.round(eased * target);
                    el.textContent = `${val}${suffix}`;
                    if (progress < 1) {
                        window.requestAnimationFrame(animate);
                    }
                };

                window.requestAnimationFrame(animate);
                observer.unobserve(el);
            });
        }, { threshold: 0.5 });

        counterEls.forEach(el => counterObserver.observe(el));
    }

    // 7. Interactive Project Category Filter
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('#projectsGrid .project-card');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter;

            filterButtons.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');

            projectCards.forEach(card => {
                const categories = (card.dataset.category || '').split(' ');
                const show = filter === 'all' || categories.includes(filter);
                card.classList.toggle('hidden-card', !show);
                if (show) {
                    card.classList.add('visible');
                }
            });
        });
    });

    // 8. Mouse-Reactive Spotlight Glow on Glass Cards
    const spotlightCards = document.querySelectorAll('.spotlight-card');
    if (window.matchMedia('(hover: hover)').matches) {
        spotlightCards.forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
                card.style.setProperty('--my', `${e.clientY - rect.top}px`);
            });
        });
    }

    // 9. One-Click Copy Email Feedback
    const copyEmailBtn = document.getElementById('copyEmailBtn');
    const copyEmailText = document.getElementById('copyEmailText');

    if (copyEmailBtn && copyEmailText) {
        let resetTimer = null;

        copyEmailBtn.addEventListener('click', async () => {
            const email = copyEmailBtn.dataset.email || '';
            try {
                await navigator.clipboard.writeText(email);
            } catch {
                // Fallback for restricted clipboard contexts
                const temp = document.createElement('textarea');
                temp.value = email;
                temp.style.position = 'fixed';
                temp.style.opacity = '0';
                document.body.appendChild(temp);
                temp.select();
                document.execCommand('copy');
                document.body.removeChild(temp);
            }

            copyEmailText.textContent = 'Copied!';
            if (resetTimer) window.clearTimeout(resetTimer);
            resetTimer = window.setTimeout(() => {
                copyEmailText.textContent = 'Copy Email';
            }, 2000);
        });
    }
});
