/**
 * Ocean's Edge - Seafood Restaurant Landing Page
 * Main JavaScript file for interactions and animations
 * 
 * Features:
 * - Smooth scroll navigation
 * - Navbar scroll effects
 * - Mobile menu toggle
 * - Menu category tabs
 * - Image lightbox gallery
 * - Scroll-triggered animations
 * - Form validation
 * - Lazy loading enhancement
 */

(function() {
    'use strict';

    // ========================================
    // DOM ELEMENTS
    // ========================================
    const DOM = {
        navbar: document.getElementById('navbar'),
        mobileMenuToggle: document.getElementById('mobileMenuToggle'),
        navLinks: document.getElementById('navLinks'),
        tabButtons: document.querySelectorAll('.tab-btn'),
        tabContents: document.querySelectorAll('.tab-content'),
        viewFullMenuBtn: document.getElementById('viewFullMenu'),
        galleryItems: document.querySelectorAll('.gallery-item'),
        lightbox: document.getElementById('lightbox'),
        lightboxImg: document.getElementById('lightboxImg'),
        lightboxCaption: document.getElementById('lightboxCaption'),
        lightboxClose: document.querySelector('.lightbox-close'),
        lightboxPrev: document.querySelector('.lightbox-prev'),
        lightboxNext: document.querySelector('.lightbox-next'),
        reservationForm: document.getElementById('reservationForm'),
        dateInput: document.getElementById('date')
    };

    // ========================================
    // STATE
    // ========================================
    let currentGalleryIndex = 0;
    let galleryImages = [];

    // ========================================
    // INITIALIZATION
    // ========================================
    function init() {
        setupNavbar();
        setupMobileMenu();
        setupMenuTabs();
        setupGallery();
        setupLightbox();
        setupScrollAnimations();
        setupReservationForm();
        setupSmoothScroll();
        setMinDate();
    }

    // ========================================
    // NAVBAR SCROLL EFFECT
    // ========================================
    function setupNavbar() {
        let lastScrollY = window.scrollY;
        let ticking = false;

        function updateNavbar() {
            const scrollY = window.scrollY;
            
            // Add/remove scrolled class based on scroll position
            if (scrollY > 50) {
                DOM.navbar.classList.add('scrolled');
            } else {
                DOM.navbar.classList.remove('scrolled');
            }

            lastScrollY = scrollY;
            ticking = false;
        }

        window.addEventListener('scroll', function() {
            if (!ticking) {
                window.requestAnimationFrame(updateNavbar);
                ticking = true;
            }
        }, { passive: true });

        // Initial check
        updateNavbar();
    }

    // ========================================
    // MOBILE MENU
    // ========================================
    function setupMobileMenu() {
        if (!DOM.mobileMenuToggle || !DOM.navLinks) return;

        DOM.mobileMenuToggle.addEventListener('click', function() {
            DOM.navLinks.classList.toggle('active');
            this.classList.toggle('active');
            
            // Accessibility: update aria-expanded
            const isExpanded = DOM.navLinks.classList.contains('active');
            this.setAttribute('aria-expanded', isExpanded);
        });

        // Close mobile menu when clicking a link
        DOM.navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', function() {
                DOM.navLinks.classList.remove('active');
                DOM.mobileMenuToggle.classList.remove('active');
            });
        });

        // Close on escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && DOM.navLinks.classList.contains('active')) {
                DOM.navLinks.classList.remove('active');
                DOM.mobileMenuToggle.classList.remove('active');
            }
        });
    }

    // ========================================
    // MENU TABS
    // ========================================
    function setupMenuTabs() {
        if (!DOM.tabButtons.length) return;

        DOM.tabButtons.forEach(button => {
            button.addEventListener('click', function() {
                const targetTab = this.dataset.tab;
                
                // Update active states
                DOM.tabButtons.forEach(btn => {
                    btn.classList.remove('active');
                    btn.setAttribute('aria-selected', 'false');
                });
                DOM.tabContents.forEach(content => {
                    content.classList.remove('active');
                });

                this.classList.add('active');
                this.setAttribute('aria-selected', 'true');
                
                const targetContent = document.getElementById(targetTab);
                if (targetContent) {
                    targetContent.classList.add('active');
                }
            });
        });

        // Keyboard navigation for tabs
        const tabList = document.querySelector('.category-tabs');
        if (tabList) {
            tabList.addEventListener('keydown', function(e) {
                const tabs = Array.from(DOM.tabButtons);
                const currentIndex = tabs.indexOf(document.activeElement);
                let newIndex = currentIndex;

                if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                    e.preventDefault();
                    newIndex = (currentIndex + 1) % tabs.length;
                } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                    e.preventDefault();
                    newIndex = (currentIndex - 1 + tabs.length) % tabs.length;
                } else if (e.key === 'Home') {
                    e.preventDefault();
                    newIndex = 0;
                } else if (e.key === 'End') {
                    e.preventDefault();
                    newIndex = tabs.length - 1;
                }

                if (newIndex !== currentIndex) {
                    tabs[newIndex].focus();
                    tabs[newIndex].click();
                }
            });
        }
    }

    // ========================================
    // VIEW FULL MENU TOGGLE
    // ========================================
    if (DOM.viewFullMenuBtn) {
        DOM.viewFullMenuBtn.addEventListener('click', function() {
            const menuCategories = document.querySelector('.menu-categories');
            const isExpanded = this.classList.toggle('expanded');
            
            // Show all tabs content when expanded (optional enhancement)
            if (isExpanded) {
                this.innerHTML = '<span>Show Less</span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 15l-6-6-6 6"/></svg>';
            } else {
                this.innerHTML = '<span>View Full Menu</span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>';
            }
        });
    }

    // ========================================
    // GALLERY & LIGHTBOX
    // ========================================
    function setupGallery() {
        // Collect all gallery images
        DOM.galleryItems.forEach((item, index) => {
            const imgSrc = item.dataset.src;
            const caption = item.querySelector('figcaption')?.textContent || '';
            galleryImages.push({ src: imgSrc, caption: caption });

            item.addEventListener('click', function() {
                openLightbox(index);
            });

            // Keyboard accessibility
            item.setAttribute('tabindex', '0');
            item.setAttribute('role', 'button');
            item.setAttribute('aria-label', `View ${caption}`);
            
            item.addEventListener('keydown', function(e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openLightbox(index);
                }
            });
        });
    }

    function setupLightbox() {
        if (!DOM.lightbox) return;

        // Close button
        DOM.lightboxClose?.addEventListener('click', closeLightbox);

        // Previous/Next buttons
        DOM.lightboxPrev?.addEventListener('click', function() {
            navigateLightbox(-1);
        });
        DOM.lightboxNext?.addEventListener('click', function() {
            navigateLightbox(1);
        });

        // Close on background click
        DOM.lightbox.addEventListener('click', function(e) {
            if (e.target === DOM.lightbox) {
                closeLightbox();
            }
        });

        // Keyboard navigation
        document.addEventListener('keydown', function(e) {
            if (!DOM.lightbox.classList.contains('active')) return;

            switch(e.key) {
                case 'Escape':
                    closeLightbox();
                    break;
                case 'ArrowLeft':
                    navigateLightbox(-1);
                    break;
                case 'ArrowRight':
                    navigateLightbox(1);
                    break;
            }
        });
    }

    function openLightbox(index) {
        if (!DOM.lightbox || !galleryImages.length) return;

        currentGalleryIndex = index;
        updateLightboxImage();
        DOM.lightbox.classList.add('active');
        DOM.lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';

        // Focus management
        DOM.lightboxClose?.focus();
    }

    function closeLightbox() {
        if (!DOM.lightbox) return;

        DOM.lightbox.classList.remove('active');
        DOM.lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';

        // Return focus to trigger element
        if (DOM.galleryItems[currentGalleryIndex]) {
            DOM.galleryItems[currentGalleryIndex].focus();
        }
    }

    function navigateLightbox(direction) {
        currentGalleryIndex = (currentGalleryIndex + direction + galleryImages.length) % galleryImages.length;
        updateLightboxImage();
    }

    function updateLightboxImage() {
        if (!DOM.lightboxImg) return;

        const image = galleryImages[currentGalleryIndex];
        DOM.lightboxImg.src = image.src;
        DOM.lightboxImg.alt = image.caption;
        if (DOM.lightboxCaption) {
            DOM.lightboxCaption.textContent = image.caption;
        }
    }

    // ========================================
    // SCROLL ANIMATIONS
    // ========================================
    function setupScrollAnimations() {
        // Add animation classes to elements
        const animatedElements = document.querySelectorAll(
            '.section-header, .featured-card, .story-content, .story-image-stack, ' +
            '.chef-quote, .gallery-item, .reservation-info, .reservation-form, ' +
            '.contact-info, .map-container'
        );

        animatedElements.forEach(el => {
            el.classList.add('fade-in');
        });

        // Add stagger animation to specific containers
        const staggerContainers = document.querySelectorAll('.featured-dishes, .story-stats, .contact-details');
        staggerContainers.forEach(container => {
            container.classList.add('stagger-children');
        });

        // Intersection Observer for triggering animations
        const observerOptions = {
            root: null,
            rootMargin: '0px 0px -100px 0px',
            threshold: 0.1
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    // Optionally unobserve after animation
                    // observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        // Observe all animated elements
        document.querySelectorAll('.fade-in, .stagger-children').forEach(el => {
            observer.observe(el);
        });
    }

    // ========================================
    // SMOOTH SCROLL
    // ========================================
    function setupSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                const targetId = this.getAttribute('href');
                if (targetId === '#') return;

                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    e.preventDefault();
                    
                    const navbarHeight = DOM.navbar ? DOM.navbar.offsetHeight : 0;
                    const targetPosition = targetElement.getBoundingClientRect().top + window.scrollY - navbarHeight - 20;

                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });

                    // Update URL without jumping
                    history.pushState(null, null, targetId);
                }
            });
        });
    }

    // ========================================
    // RESERVATION FORM
    // ========================================
    function setupReservationForm() {
        if (!DOM.reservationForm) return;

        DOM.reservationForm.addEventListener('submit', function(e) {
            e.preventDefault();

            // Basic validation
            const formData = new FormData(this);
            const data = Object.fromEntries(formData.entries());

            // Validate date is not in the past
            const selectedDate = new Date(data.date);
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (selectedDate < today) {
                showFormMessage('Please select a future date.', 'error');
                return;
            }

            // Simulate form submission
            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Submitting...';
            submitBtn.disabled = true;

            // Simulate API call
            setTimeout(() => {
                showFormMessage('Thank you! Your reservation request has been received. We\'ll confirm shortly.', 'success');
                DOM.reservationForm.reset();
                setMinDate();
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }, 1500);
        });
    }

    function showFormMessage(message, type) {
        // Remove existing message
        const existingMessage = DOM.reservationForm.querySelector('.form-message');
        if (existingMessage) {
            existingMessage.remove();
        }

        // Create message element
        const messageEl = document.createElement('div');
        messageEl.className = `form-message form-message-${type}`;
        messageEl.textContent = message;
        messageEl.style.cssText = `
            padding: 1rem;
            margin-bottom: 1rem;
            border-radius: 8px;
            font-size: 0.9rem;
            text-align: center;
            ${type === 'success' 
                ? 'background-color: #d4edda; color: #155724; border: 1px solid #c3e6cb;' 
                : 'background-color: #f8d7da; color: #721c24; border: 1px solid #f5c6cb;'}
        `;

        DOM.reservationForm.insertBefore(messageEl, DOM.reservationForm.firstChild);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            messageEl.style.opacity = '0';
            messageEl.style.transition = 'opacity 0.3s ease';
            setTimeout(() => messageEl.remove(), 300);
        }, 5000);
    }

    function setMinDate() {
        if (!DOM.dateInput) return;
        
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        DOM.dateInput.min = `${year}-${month}-${day}`;
    }

    // ========================================
    // LAZY LOADING ENHANCEMENT
    // ========================================
    function enhanceLazyLoading() {
        // Check for native lazy loading support
        if ('loading' in HTMLImageElement.prototype) {
            // Browser supports native lazy loading
            return;
        }

        // Fallback for older browsers
        const lazyImages = document.querySelectorAll('img[loading="lazy"]');
        
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.src = img.dataset.src || img.src;
                        imageObserver.unobserve(img);
                    }
                });
            });

            lazyImages.forEach(img => imageObserver.observe(img));
        }
    }

    // ========================================
    // UTILITY FUNCTIONS
    // ========================================
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    function throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // ========================================
    // RUN INITIALIZATION
    // ========================================
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Enhance lazy loading after DOM is ready
    enhanceLazyLoading();

})();
