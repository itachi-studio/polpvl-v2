/**
 * PolPVL Main JavaScript
 * Handles theme toggle, i18n, navigation, FAQ, and other interactions
 */

class PolPVLSite {
    constructor() {
        this.currentLang = 'ru';
        this.currentTheme = 'light';
        this.isMobileMenuOpen = false;

        this.initElements();
        this.bindEvents();
        this.initTheme();
        this.initLanguage();
        this.initMobileMenu();
        this.initFAQ();
        this.initForms();
        this.initSmoothScrolling();
    }

    initElements() {
        // Theme elements
        this.themeToggle = document.querySelectorAll('.theme-toggle');
        this.htmlElement = document.documentElement;

        // Language elements
        this.langButtons = document.querySelectorAll('.lang-btn');

        // Navigation elements
        this.burgerMenu = document.querySelector('.burger-menu');
        this.mobileMenu = document.querySelector('.mobile-menu');
        this.navLinks = document.querySelectorAll('.nav-link');

        // FAQ elements
        this.faqItems = document.querySelectorAll('.faq-item');
        this.faqQuestions = document.querySelectorAll('.faq-question');

        // Form elements
        this.contactForm = document.getElementById('contact-form');
        this.phoneInputs = document.querySelectorAll('input[type="tel"]');
    }

    bindEvents() {
        // Theme toggle
        this.themeToggle.forEach(toggle => {
            toggle.addEventListener('click', () => this.toggleTheme());
        });

        // Language toggle
        this.langButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.switchLanguage(e.target.dataset.lang));
        });

        // Mobile menu
        this.burgerMenu?.addEventListener('click', () => this.toggleMobileMenu());

        // Close mobile menu on link click
        this.navLinks.forEach(link => {
            link.addEventListener('click', () => this.closeMobileMenu());
        });

        // Close mobile menu on escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isMobileMenuOpen) {
                this.closeMobileMenu();
            }
        });

        // Close mobile menu on outside click
        document.addEventListener('click', (e) => {
            if (this.isMobileMenuOpen &&
                !this.mobileMenu.contains(e.target) &&
                !this.burgerMenu.contains(e.target)) {
                this.closeMobileMenu();
            }
        });

        // FAQ accordion
        this.faqQuestions.forEach(question => {
            question.addEventListener('click', (e) => this.toggleFAQ(e.currentTarget));
        });

        // Form submission
        this.contactForm?.addEventListener('submit', (e) => this.handleFormSubmit(e));

        // Phone input formatting
        this.phoneInputs.forEach(input => {
            input.addEventListener('input', (e) => this.formatPhoneNumber(e.target));
        });

        // Window resize
        window.addEventListener('resize', () => this.handleResize());
    }

    // Theme Management
    initTheme() {
        const savedTheme = localStorage.getItem('polpvl-theme') || 'light';
        this.setTheme(savedTheme);
    }

    toggleTheme() {
        const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.setTheme(newTheme);
    }

    setTheme(theme) {
        this.currentTheme = theme;
        this.htmlElement.setAttribute('data-theme', theme);
        localStorage.setItem('polpvl-theme', theme);

        // Update theme toggle icons
        this.themeToggle.forEach(toggle => {
            const icon = toggle.querySelector('.theme-icon');
            icon.textContent = theme === 'light' ? '🌙' : '☀️';
        });
    }

    // Language Management
    initLanguage() {
        const savedLang = localStorage.getItem('polpvl-lang') || 'ru';
        this.switchLanguage(savedLang, false);
    }

    async switchLanguage(lang, save = true) {
        if (lang === this.currentLang) return;

        this.currentLang = lang;

        // Update active language button
        this.langButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.lang === lang);
        });

        // Load translations
        try {
            const translations = await this.loadTranslations(lang);
            this.applyTranslations(translations);

            if (save) {
                localStorage.setItem('polpvl-lang', lang);
            }

            // Update HTML lang attribute
            document.documentElement.lang = lang;
        } catch (error) {
            console.error('Error loading translations:', error);
        }
    }

    async loadTranslations(lang) {
        // Inline translations object to avoid additional HTTP requests
        const translations = {
            ru: {
                'hero.title': 'Напольные покрытия в Павлодаре под ключ',
                'hero.subtitle': 'Ламинат, линолеум, паркет, виниловые полы. Бесплатный выезд и замер. Работаем по всему Павлодару и области.',
                'hero.text': 'Компания PolPVL — ваш надёжный партнёр в выборе и укладке качественных напольных покрытий. Работаем напрямую с клиентами без посредников и завышенных наценок. Чисто. Быстро. Гарантия.',
                'hero.cta_primary': 'Получить расчёт стоимости',
                'hero.cta_secondary': 'Вызвать замерщика бесплатно',
                'services.title': 'Большой выбор напольных покрытий по выгодным ценам',
                'calculator.title': 'Рассчитайте стоимость прямо сейчас',
                'contact.title': 'Готовы сделать ваши полы идеальными',
                // Add more translations as needed
            },
            kz: {
                'hero.title': 'Pavlodarda kalyptasynan edenbetin ornatyluy',
                'hero.subtitle': 'Laminat, linoleum, parket, vinil edenbekteri. Tekesirim zhane olshem tegin. Pavlodar men oblys boiynsha zhumys isteymin.',
                'hero.text': 'PolPVL kompaniyasy — sizdin seiimdi zhane sapaly edenbekteri ornatu boyynsha senimdi sherigingiz. Kliyenttermen tikeleyi zhumys isteymin, delgersiz zhane artyk bagalarsyz.',
                'hero.cta_primary': 'Baga esepteluin alyu',
                'hero.cta_secondary': 'Tegin olsheuushyny shaqyryu',
                'services.title': 'Tiimdi bagalardagy edenbekterinin ulken tandauy',
                'calculator.title': 'Bagany osyai eseptep koringiz',
                'contact.title': 'Sizdin edenberingizdi keremetke aylandyruga dayynmyz',
                // Add more translations as needed
            }
        };

        return translations[lang] || translations.ru;
    }

    applyTranslations(translations) {
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            if (translations[key]) {
                if (element.tagName === 'INPUT' && element.type === 'submit') {
                    element.value = translations[key];
                } else if (element.hasAttribute('placeholder')) {
                    element.placeholder = translations[key];
                } else {
                    element.textContent = translations[key];
                }
            }
        });
    }

    // Mobile Menu Management
    initMobileMenu() {
        // Ensure mobile menu is properly hidden initially
        this.mobileMenu.style.visibility = 'hidden';
        this.mobileMenu.style.opacity = '0';
        this.burgerMenu.setAttribute('aria-expanded', 'false');
    }

    toggleMobileMenu() {
        if (this.isMobileMenuOpen) {
            this.closeMobileMenu();
        } else {
            this.openMobileMenu();
        }
    }

    openMobileMenu() {
        this.isMobileMenuOpen = true;
        this.mobileMenu.style.visibility = 'visible';
        this.mobileMenu.style.opacity = '1';
        this.mobileMenu.classList.add('open');
        this.burgerMenu.classList.add('open');
        this.burgerMenu.setAttribute('aria-expanded', 'true');

        // Prevent body scroll
        document.body.style.overflow = 'hidden';

        // Focus first menu item for accessibility
        const firstLink = this.mobileMenu.querySelector('.nav-link');
        firstLink?.focus();
    }

    closeMobileMenu() {
        this.isMobileMenuOpen = false;
        this.mobileMenu.style.visibility = 'hidden';
        this.mobileMenu.style.opacity = '0';
        this.mobileMenu.classList.remove('open');
        this.burgerMenu.classList.remove('open');
        this.burgerMenu.setAttribute('aria-expanded', 'false');

        // Restore body scroll
        document.body.style.overflow = '';

        // Return focus to burger button
        this.burgerMenu.focus();
    }

    // FAQ Management
    initFAQ() {
        // Ensure all FAQ items are closed initially
        this.faqItems.forEach(item => {
            item.classList.remove('open');
        });
    }

    toggleFAQ(questionElement) {
        const faqItem = questionElement.closest('.faq-item');
        const isOpen = faqItem.classList.contains('open');

        // Close all FAQ items (accordion behavior)
        this.faqItems.forEach(item => {
            item.classList.remove('open');
        });

        // Open clicked item if it wasn't open
        if (!isOpen) {
            faqItem.classList.add('open');
        }

        // Update icon
        const icon = questionElement.querySelector('.faq-icon');
        icon.textContent = isOpen ? '+' : '−';
    }

    // Form Management
    initForms() {
        // Add input validation styles
        const inputs = document.querySelectorAll('.form-input');
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateInput(input));
            input.addEventListener('input', () => this.clearValidationError(input));
        });
    }

    validateInput(input) {
        const value = input.value.trim();
        let isValid = true;

        if (input.required && !value) {
            isValid = false;
        } else if (input.type === 'email' && value && !this.isValidEmail(value)) {
            isValid = false;
        } else if (input.type === 'tel' && value && !this.isValidPhone(value)) {
            isValid = false;
        }

        input.classList.toggle('error', !isValid);
        return isValid;
    }

    clearValidationError(input) {
        input.classList.remove('error');
    }

    isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    isValidPhone(phone) {
        const cleanPhone = phone.replace(/\D/g, '');
        return cleanPhone.length >= 10;
    }

    formatPhoneNumber(input) {
        let value = input.value.replace(/\D/g, '');

        if (value.startsWith('8')) {
            value = '7' + value.substring(1);
        }

        if (value.startsWith('7')) {
            value = value.substring(0, 11);
            let formatted = '+7';
            if (value.length > 1) formatted += ' (' + value.substring(1, 4);
            if (value.length > 4) formatted += ') ' + value.substring(4, 7);
            if (value.length > 7) formatted += ' ' + value.substring(7, 9);
            if (value.length > 9) formatted += ' ' + value.substring(9, 11);
            input.value = formatted;
        }
    }

    async handleFormSubmit(e) {
        e.preventDefault();

        const form = e.target;
        const formData = new FormData(form);
        const submitButton = form.querySelector('button[type="submit"]');
        const originalText = submitButton.textContent;

        // Validate all form fields
        const inputs = form.querySelectorAll('.form-input[required]');
        let isValid = true;
        inputs.forEach(input => {
            if (!this.validateInput(input)) {
                isValid = false;
            }
        });

        if (!isValid) {
            return;
        }

        // Show loading state
        submitButton.textContent = 'Отправляем...';
        submitButton.disabled = true;

        try {
            // Include calculator data if available
            if (window.calculator) {
                const calcData = window.calculator.getCalculationData();
                if (calcData) {
                    formData.append('calculator_data', JSON.stringify(calcData));
                }
            }

            // Here you would typically send to your backend
            // For now, we'll just simulate success and redirect to WhatsApp
            await this.simulateFormSubmission(formData);

            // Redirect to WhatsApp
            const phone = '77751628127';
            const name = formData.get('name');
            const flooring = formData.get('flooring');
            const comment = formData.get('comment');

            let message = `Здравствуйте! Меня зовут ${name}. Интересует укладка ${flooring}.`;
            if (comment) message += ` ${comment}`;

            const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
            window.open(whatsappUrl, '_blank');

            // Reset form
            form.reset();

        } catch (error) {
            console.error('Form submission error:', error);
            alert('Произошла ошибка при отправке. Пожалуйста, попробуйте снова или позвоните нам напрямую.');
        } finally {
            submitButton.textContent = originalText;
            submitButton.disabled = false;
        }
    }

    async simulateFormSubmission(formData) {
        // Simulate API call delay
        return new Promise(resolve => setTimeout(resolve, 1000));
    }

    // Smooth Scrolling
    initSmoothScrolling() {
        document.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(link.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }

    // Window Resize Handler
    handleResize() {
        // Close mobile menu on larger screens
        if (window.innerWidth >= 768 && this.isMobileMenuOpen) {
            this.closeMobileMenu();
        }

        // Check for horizontal scroll on mobile
        if (window.innerWidth <= 768) {
            const hasHorizontalScroll = document.body.scrollWidth > window.innerWidth;
            if (hasHorizontalScroll) {
                console.warn('Horizontal scroll detected on mobile');
                document.body.style.overflowX = 'hidden';
            }
        }
    }
}

// Core Web Vitals optimization
function optimizePerformance() {
    // Lazy load images
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src || img.src;
                    img.classList.remove('lazy');
                    observer.unobserve(img);
                }
            });
        });

        document.querySelectorAll('img[loading="lazy"]').forEach(img => {
            imageObserver.observe(img);
        });
    }

    // Defer non-critical CSS
    const deferredStyles = ['animations', 'print'];
    deferredStyles.forEach(style => {
        const link = document.querySelector(`link[data-defer="${style}"]`);
        if (link) {
            setTimeout(() => {
                link.rel = 'stylesheet';
            }, 100);
        }
    });
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    window.polpvlSite = new PolPVLSite();
    optimizePerformance();

    // Add loading complete class for animations
    document.body.classList.add('loaded');
});

// Handle page visibility changes (for analytics)
document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
        // Page is hidden
    } else {
        // Page is visible again
    }
});

export default PolPVLSite;