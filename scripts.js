/**
 * CV Duta Sarana Bersama - Interactivity
 */

document.addEventListener('DOMContentLoaded', () => {
    console.log('CV Duta Sarana Bersama - Premium Experience Active');

    // 0. Smooth Scroll (Lenis) - Snappy Config
    const lenis = new Lenis({
        lerp: 0.1, // Lebih snappy daripada duration
        wheelMultiplier: 1,
        smoothWheel: true,
        smoothTouch: false,
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Centralized Scroll Updates
    lenis.on('scroll', ({ scroll }) => {
        handleScroll();
        highlightActiveLink();
        updateProgress();
    });

    // 0. Theme Toggle Logic
    const themeToggle = document.getElementById('theme-toggle');
    const currentTheme = localStorage.getItem('theme') || 'light';

    if (currentTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            let theme = document.documentElement.getAttribute('data-theme');
            if (theme === 'dark') {
                document.documentElement.setAttribute('data-theme', 'light');
                localStorage.setItem('theme', 'light');
            } else {
                document.documentElement.setAttribute('data-theme', 'dark');
                localStorage.setItem('theme', 'dark');
            }
        });
    }

    // 0.1 Custom Cursor Logic
    const cursor = document.querySelector('.custom-cursor');
    const hoverables = document.querySelectorAll('a, button, .project-card, .service-card');

    if (cursor) {
        document.addEventListener('mousemove', (e) => {
            cursor.style.left = e.clientX + 'px';
            cursor.style.top = e.clientY + 'px';
        });

        hoverables.forEach(el => {
            el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
            el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
        });
    }

    // 0.2 Reading Progress Bar
    const progressBar = document.getElementById('reading-progress');
    const updateProgress = () => {
        if (!progressBar) return;
        const totalHeight = document.body.scrollHeight - window.innerHeight;
        const progress = (window.pageYOffset / totalHeight) * 100;
        progressBar.style.width = progress + '%';
    };
    // Removed duplicate window.addEventListener('scroll', updateProgress);

    // 1. Sticky Header Logic
    const header = document.querySelector('header');
    const scrollThreshold = 50;

    const handleScroll = () => {
        if (!header) return;
        if (window.scrollY > scrollThreshold) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        // updateProgress(); // Handled by Lenis centralized scroll
    };

    // Smooth Navigation Links Integration
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetEl = document.querySelector(targetId);
            
            if (targetEl) {
                lenis.scrollTo(targetEl, {
                    offset: -80, // Offset for sticky header
                    duration: 1.5,
                    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
                });
            }
        });
    });

    // Removed duplicate window.addEventListener('scroll', handleScroll);

    // 2. Scroll Reveal Animation (Staggered Support)
    const revealElements = document.querySelectorAll('.reveal');

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // If it's a grid container, stagger the children
                if (entry.target.classList.contains('services-grid') || 
                    entry.target.classList.contains('features-grid') || 
                    entry.target.classList.contains('project-grid')) {
                    
                    const items = entry.target.children;
                    Array.from(items).forEach((item, index) => {
                        setTimeout(() => {
                            item.classList.add('active');
                        }, index * 100); // 100ms stagger
                    });
                }
                
                entry.target.classList.add('active');
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));
    
    // Also observe grids specifically for staggering
    const staggeredGrids = document.querySelectorAll('.services-grid, .features-grid, .project-grid');
    staggeredGrids.forEach(grid => revealObserver.observe(grid));

    // 4. Mobile Menu Toggle
    const mobileToggle = document.querySelector('.mobile-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (mobileToggle && navLinks) {
        mobileToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            mobileToggle.classList.toggle('open');
        });

        const links = navLinks.querySelectorAll('a');
        links.forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                mobileToggle.classList.remove('open');
            });
        });
    }

    // 5. Active Link Highlighting
    const sections = document.querySelectorAll('section[id]');

    const highlightActiveLink = () => {
        let scrollY = window.pageYOffset + 150; // Offset for better detection

        sections.forEach(current => {
            const sectionHeight = current.offsetHeight;
            const sectionTop = current.offsetTop;
            const sectionId = current.getAttribute('id');

            if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                document.querySelectorAll('.nav-links a').forEach(link => link.classList.remove('active'));
                document.querySelector('.nav-links a[href*=' + sectionId + ']')?.classList.add('active');
            }
        });
    };

    // Removed duplicate window.addEventListener('scroll', highlightActiveLink);

    // 6. Stats Counter Animation
    const counters = document.querySelectorAll('.counter');
    const speed = 200;

    const startCounter = (counter) => {
        const updateCount = () => {
            const target = +counter.getAttribute('data-target');
            const count = +counter.innerText;
            const inc = target / speed;

            if (count < target) {
                counter.innerText = Math.ceil(count + inc);
                setTimeout(updateCount, 1);
            } else {
                counter.innerText = target + (counter.parentElement.innerText.includes('Klien') ? '%' : '+');
            }
        };
        updateCount();
    };

    const statsSection = document.querySelector('.stats-section');
    if (statsSection && counters.length > 0) {
        const statsObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    counters.forEach(counter => startCounter(counter));
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        statsObserver.observe(statsSection);
    }

    // 7. Back to Top Logic
    const backToTopBtn = document.getElementById('back-to-top');

    const handleBackToTop = () => {
        if (!backToTopBtn) return;
        if (window.scrollY > 500) {
            backToTopBtn.classList.add('show');
        } else {
            backToTopBtn.classList.remove('show');
        }
    };

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
        window.addEventListener('scroll', handleBackToTop);
    }

    // 8. Project Modal Logic
    const projectModal = document.getElementById('project-modal');
    const modalClose = document.querySelector('.modal-close');
    const projectCards = document.querySelectorAll('.project-card');

    console.log('Project Cards found:', projectCards.length);

    const projectData = {
        'cakrawala': {
            title: 'Menara Cakrawala, Jakarta',
            desc: 'Pembangunan gedung perkantoran 25 lantai dengan konsep green building dan sistem keamanan terintegrasi tingkat tinggi.',
            location: 'Jakarta Pusat',
            area: '15.000 m2',
            status: 'Selesai (2025)',
            img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB9Tpc5rODS6UvMWTVjIKXmnrDABkC-HKgJQdUX3FBqmYIJ-7Mkn8TtcJQFvm5QSqio24yDTPmB48wWPYGrjwIpQQvJMwYYihI_T4Nd0cDu_xv5x5Mka1-Q-aQp3LKcwW0xEliWAoCvKrrlctO_PEA-SGVMojKyMxGhGBWfuKa5kTvm80LVEC7OKt0vbmKx9CXXN0nzgr6CymirF-3KivMmxq0_OEYkYy4SpkAQ-N8pHn4l7KY8VCEhwAR4om7mR4dIUCCCT8dy3cQE'
        },
        'harmoni': {
            title: 'Apartemen Harmoni, Bandung',
            desc: 'Kompleks hunian vertikal modern dengan fasilitas lengkap, termasuk kolam renang infinity dan area komersial di lantai dasar.',
            location: 'Dago, Bandung',
            area: '8.500 m2',
            status: 'Selesai (2024)',
            img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA79MF6qbUFsKvskRez4J-aGgZ-vy39AG5-T0QlJo9p6Mr39fo4yFrtmszy2haKPQDrStxIOHd3yWCJf6mzEQcE5p_0VokR-32TeHUgyYQ-GENxVQWCWUtESxGieNe88ZV-EmyXspGozuifRCZRs8j0A1bBVBrCDg0CI1O8g8N-kxJasMU-C7fA_VxbkW_NVfHoe0uJ7dKbPJP-pdljszLDdB-SGSoJbCPeS7Uf-lPOYbuxGvoJIxOXh4j7ZSaT64O5XzAmi80w2Ihu'
        },
        'jembatan': {
            title: 'Jembatan Biru, Surabaya',
            desc: 'Proyek infrastruktur jembatan bentang panjang yang menghubungkan dua area industri utama dengan teknologi beton prategang.',
            location: 'Surabaya Timur',
            area: 'Panjang 450m',
            status: 'Selesai (2024)',
            img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCeZm6rdTbOS1bpew-GWUXf6tVE0Q_YSTAA-UDSv0HuDKWqmqqEvFUr44D4-ZBE_IYTuhdsMp6mnpVhwR_63waFiTom9AuJxuIqp3ax6-5MnPmeSCCLrSzzJA-pz-6oWduW3OG1bQv7SScIwe0WzXPUSS582xkD9eOt_YQmSF-yLX0KYU1AMjfKVvVcBoWX56SBw4OWsE_LV9qeEFTV-S6A0o5CeInQWDe0i0kj50KzGqmp8bIlsmfnn7bYUpS0ip-btODRbcowt6z2'
        }
    };

    const openModal = (projectId) => {
        console.log('Opening modal for:', projectId);
        const data = projectData[projectId];
        if (!data || !projectModal) return;

        const titleEl = document.getElementById('modal-title');
        const descEl = document.getElementById('modal-desc');
        const locEl = document.getElementById('modal-location');
        const areaEl = document.getElementById('modal-area');
        const statusEl = document.getElementById('modal-status');
        const imgEl = document.getElementById('modal-img');

        if (titleEl) titleEl.innerText = data.title;
        if (descEl) descEl.innerText = data.desc;
        if (locEl) locEl.innerText = data.location;
        if (areaEl) areaEl.innerText = data.area;
        if (statusEl) statusEl.innerText = data.status;
        if (imgEl) imgEl.src = data.img;

        projectModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    const closeModal = () => {
        if (projectModal) {
            projectModal.classList.remove('active');
            document.body.style.overflow = '';
        }
    };

    projectCards.forEach(card => {
        const btn = card.querySelector('.btn-detail');
        const projectId = card.getAttribute('data-project');

        if (btn) {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                openModal(projectId);
            });
        }
    });

    if (modalClose) {
        modalClose.addEventListener('click', closeModal);
    }

    window.addEventListener('click', (e) => {
        if (e.target === projectModal) closeModal();
    });
});
