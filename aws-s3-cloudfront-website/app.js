/* ===================================================
   CloudVista - JavaScript Application Logic
   =================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // ---- Theme Toggle ----
    const themeToggle = document.getElementById('theme-toggle');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
    
    const getStoredTheme = () => localStorage.getItem('cloudvista-theme');
    const setTheme = (theme) => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('cloudvista-theme', theme);
    };

    // Initialize theme
    const storedTheme = getStoredTheme();
    if (storedTheme) {
        setTheme(storedTheme);
    } else if (!prefersDark.matches) {
        setTheme('light');
    }

    themeToggle.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme');
        setTheme(current === 'light' ? 'dark' : 'light');
    });

    // ---- Navbar Scroll Effect ----
    const navbar = document.getElementById('navbar');
    let lastScroll = 0;

    const handleScroll = () => {
        const scrollY = window.scrollY;
        
        if (scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        lastScroll = scrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Initial check

    // ---- Mobile Navigation ----
    const navToggle = document.getElementById('nav-toggle');
    const navLinks = document.querySelector('.nav-links');

    navToggle.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        navToggle.classList.toggle('active');
    });

    // Close mobile nav on link click
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            navToggle.classList.remove('active');
        });
    });

    // ---- Active Navigation Link ----
    const sections = document.querySelectorAll('section[id]');
    const navLinkElements = document.querySelectorAll('.nav-link');

    const updateActiveLink = () => {
        const scrollPos = window.scrollY + 100;

        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');

            if (scrollPos >= top && scrollPos < top + height) {
                navLinkElements.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    };

    window.addEventListener('scroll', updateActiveLink, { passive: true });

    // ---- Animated Stats Counter ----
    const statNumbers = document.querySelectorAll('.stat-number');
    let statsAnimated = false;

    const animateStats = () => {
        if (statsAnimated) return;

        const heroStats = document.querySelector('.hero-stats');
        if (!heroStats) return;

        const rect = heroStats.getBoundingClientRect();
        if (rect.top > window.innerHeight || rect.bottom < 0) return;

        statsAnimated = true;

        statNumbers.forEach(num => {
            const target = parseFloat(num.dataset.target);
            const isDecimal = target % 1 !== 0;
            const duration = 2000;
            const startTime = performance.now();

            const updateCounter = (currentTime) => {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                
                // Ease out cubic
                const eased = 1 - Math.pow(1 - progress, 3);
                const current = eased * target;

                if (isDecimal) {
                    num.textContent = current.toFixed(2);
                } else {
                    num.textContent = Math.floor(current);
                }

                if (progress < 1) {
                    requestAnimationFrame(updateCounter);
                } else {
                    num.textContent = isDecimal ? target.toFixed(2) : target;
                }
            };

            requestAnimationFrame(updateCounter);
        });
    };

    window.addEventListener('scroll', animateStats, { passive: true });
    animateStats(); // Check on load

    // ---- Scroll Reveal ----
    const revealElements = document.querySelectorAll(
        '.service-card, .arch-node, .feature-item, .pricing-card'
    );

    const revealObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry, index) => {
                if (entry.isIntersecting) {
                    // Stagger animation based on sibling index
                    const siblings = entry.target.parentElement.children;
                    const siblingIndex = Array.from(siblings).indexOf(entry.target);
                    
                    setTimeout(() => {
                        entry.target.classList.add('revealed');
                    }, siblingIndex * 100);
                    
                    revealObserver.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px',
        }
    );

    revealElements.forEach(el => revealObserver.observe(el));

    // ---- Smooth Scroll for Anchor Links ----
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = anchor.getAttribute('href');
            if (targetId === '#') return;
            
            const target = document.querySelector(targetId);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // ---- Contact Form ----
    const contactForm = document.getElementById('contact-form');
    const submitBtn = document.getElementById('submit-btn');

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // Simulate form submission
        submitBtn.disabled = true;
        submitBtn.innerHTML = `
            <svg class="spinner" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10" stroke-opacity="0.25"/>
                <path d="M12 2a10 10 0 019.95 9" stroke-linecap="round"/>
            </svg>
            <span>Sending...</span>
        `;
        submitBtn.querySelector('.spinner').style.animation = 'spin 1s linear infinite';

        setTimeout(() => {
            submitBtn.innerHTML = `
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M5 12l5 5L20 7"/>
                </svg>
                <span>Message Sent!</span>
            `;
            submitBtn.style.background = 'linear-gradient(135deg, #28c840 0%, #00D2FF 100%)';

            setTimeout(() => {
                contactForm.reset();
                submitBtn.disabled = false;
                submitBtn.innerHTML = `
                    <span>Send Message</span>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
                    </svg>
                `;
                submitBtn.style.background = '';
            }, 2000);
        }, 1500);
    });

    // ---- Parallax effect for hero ----
    const heroContent = document.querySelector('.hero-content');
    const heroVisual = document.querySelector('.hero-visual');

    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;
        if (scrollY < window.innerHeight) {
            const factor = scrollY * 0.3;
            heroContent.style.transform = `translateY(${factor * 0.5}px)`;
            heroVisual.style.transform = `translateY(${factor * 0.3}px)`;
        }
    }, { passive: true });

    // ---- Typing cursor for terminal ----
    const terminalLines = document.querySelectorAll('.terminal-line');
    
    // Hide all lines initially except the first prompt
    terminalLines.forEach(line => {
        if (!line.classList.contains('cursor-line')) {
            line.style.display = 'none';
        }
    });

    const startTerminalAnimation = () => {
        let maxDelay = 0;
        
        terminalLines.forEach(line => {
            if (line.classList.contains('cursor-line')) return;
            
            const delay = parseInt(line.getAttribute('data-delay') || '0');
            if (delay > maxDelay) maxDelay = delay;
            
            setTimeout(() => {
                line.style.display = 'flex';
                // Find the cursor line and move it to the bottom
                const cursorLine = document.querySelector('.cursor-line');
                if (cursorLine) {
                    cursorLine.parentElement.appendChild(cursorLine);
                }
            }, delay);
        });

        // Add a final delay for the cursor line to reappear at the bottom
        setTimeout(() => {
            const cursorLine = document.querySelector('.cursor-line');
            if (cursorLine) {
                cursorLine.style.display = 'flex';
                cursorLine.parentElement.appendChild(cursorLine);
            }
        }, maxDelay + 400);
    };

    // Start terminal animation when in view
    const terminalObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                startTerminalAnimation();
                terminalObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    const terminal = document.querySelector('.terminal');
    if (terminal) {
        terminalObserver.observe(terminal);
    }

    // Additional interactivity for service cards
    document.querySelectorAll('.service-card').forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.setProperty('--mouse-x', '50%');
            card.style.setProperty('--mouse-y', '50%');
        });

        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            card.style.setProperty('--mouse-x', `${x}%`);
            card.style.setProperty('--mouse-y', `${y}%`);
        });
    });

    console.log('%c⚡ CloudVista loaded successfully', 'color: #6C5CE7; font-size: 14px; font-weight: bold;');
});

// ---- CSS spinner animation injection ----
const style = document.createElement('style');
style.textContent = `
    @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }
`;
document.head.appendChild(style);
