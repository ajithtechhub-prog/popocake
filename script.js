document.addEventListener('DOMContentLoaded', () => {
    // ── NAVIGATION ──
    const nav = document.getElementById('main-nav');
    const menuToggle = document.getElementById('menu-toggle');
    const navLinksContainer = document.getElementById('nav-links');
    const navLinks = document.querySelectorAll('.nav-links a');
    const sections = document.querySelectorAll('section');

    // Scroll effect for nav
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            nav.classList.add('scrolled');
        } else {
            nav.classList.remove('scrolled');
        }

        // Active link highlighting
        let current = "";
        sections.forEach((section) => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.pageYOffset >= sectionTop - 100) {
                current = section.getAttribute("id");
            }
        });

        navLinks.forEach((a) => {
            a.classList.remove("active");
            if (a.getAttribute("href").includes(current)) {
                a.classList.add("active");
            }
        });

        // Scroll to top button visibility
        const scrollTopBtn = document.getElementById('scroll-top');
        if (window.scrollY > 500) {
            scrollTopBtn.classList.add('visible');
        } else {
            scrollTopBtn.classList.remove('visible');
        }
    });

    // Mobile menu toggle
    menuToggle.addEventListener('click', () => {
        navLinksContainer.classList.toggle('open');
        menuToggle.classList.toggle('active');
    });

    // Close menu when clicking links
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navLinksContainer.classList.remove('open');
            menuToggle.classList.remove('active');
        });
    });

    // ── REVEAL ANIMATIONS ──
    const observerOptions = {
        threshold: 0.1
    };

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal').forEach(el => {
        revealObserver.observe(el);
    });

    // ── MENU TABS ──
    const tabBtns = document.querySelectorAll('.tab-btn');
    const productCards = document.querySelectorAll('.product-card');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update buttons
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Filter products
            const category = btn.getAttribute('data-tab');
            productCards.forEach(card => {
                if (category === 'all' || card.getAttribute('data-category') === category) {
                    card.style.display = 'block';
                    setTimeout(() => card.style.opacity = '1', 10);
                } else {
                    card.style.opacity = '0';
                    setTimeout(() => card.style.display = 'none', 300);
                }
            });
        });
    });

    // ── CART LOGIC ──
    let cartCount = 0;
    const cartBadge = document.querySelector('.cart-badge');
    const addBtns = document.querySelectorAll('.add-btn');
    const toast = document.getElementById('toast');

    function showToast(message) {
        toast.textContent = message;
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    addBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            cartCount++;
            cartBadge.setAttribute('data-count', cartCount);
            showToast('Item added to cart!');
            
            // Tiny animation for badge
            cartBadge.style.transform = 'scale(1.2)';
            setTimeout(() => cartBadge.style.transform = 'scale(1)', 200);
        });
    });

    // ── FORM SUBMISSION ──
    const orderForm = document.getElementById('order-form');
    const successMsg = document.getElementById('success-msg');

    if (orderForm) {
        orderForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = orderForm.querySelector('button');
            const originalText = btn.textContent;
            
            btn.disabled = true;
            btn.textContent = 'Processing...';

            // Simulate API call
            setTimeout(() => {
                orderForm.reset();
                btn.disabled = false;
                btn.textContent = originalText;
                successMsg.style.display = 'block';
                showToast('Order request submitted!');
                
                setTimeout(() => {
                    successMsg.style.display = 'none';
                }, 5000);
            }, 1500);
        });
    }

    // ── LOGIN LOGIC ──
    const loginNavBtn = document.getElementById('login-nav-btn');
    const loginModal = document.getElementById('login-modal');
    const closeLogin = document.getElementById('close-login');
    const loginForm = document.getElementById('login-form');
    const loginError = document.getElementById('login-error');
    const userProfile = document.getElementById('user-profile');
    const userNameSpan = document.getElementById('user-name');
    const logoutBtn = document.getElementById('logout-btn');

    const SHEET_URL = 'https://docs.google.com/spreadsheets/d/1i1iU7oDZlNroNqx7c7-LMwKAOYiCT-WGfL8Ldv9u6wg/gviz/tq?tqx=out:csv';

    // Open Modal
    loginNavBtn.addEventListener('click', () => {
        loginModal.classList.add('open');
        document.body.style.overflow = 'hidden';
    });

    // Close Modal
    const closeModal = () => {
        loginModal.classList.remove('open');
        document.body.style.overflow = 'auto';
        loginError.style.display = 'none';
        loginForm.reset();
    };

    closeLogin.addEventListener('click', closeModal);
    loginModal.addEventListener('click', (e) => {
        if (e.target === loginModal) closeModal();
    });

    // Check Login State
    const checkLoginState = () => {
        const savedName = localStorage.getItem('userName');
        if (savedName) {
            loginNavBtn.style.display = 'none';
            userProfile.style.display = 'flex';
            userNameSpan.textContent = `Hello, ${savedName}`;
        } else {
            loginNavBtn.style.display = 'inline-flex';
            userProfile.style.display = 'none';
        }
    };

    checkLoginState();

    // Logout
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('userName');
        localStorage.removeItem('userEmail');
        checkLoginState();
        showToast('Logged out successfully');
    });

    // Handle Login
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const submitBtn = loginForm.querySelector('button');
        
        submitBtn.disabled = true;
        submitBtn.textContent = 'Verifying...';
        loginError.style.display = 'none';

        try {
            const response = await fetch(SHEET_URL);
            const data = await response.text();
            
            // Simple CSV parsing
            const rows = data.split('\n').map(row => {
                // Handle potential quotes in CSV
                return row.split(',').map(cell => cell.replace(/^"(.*)"$/, '$1').trim());
            });

            let authenticated = false;
            let userName = '';

            for (let i = 1; i < rows.length; i++) {
                const [dbName, dbEmail, dbPassword] = rows[i];
                if (dbEmail === email && dbPassword === password) {
                    authenticated = true;
                    userName = dbName;
                    break;
                }
            }

            if (authenticated) {
                localStorage.setItem('userEmail', email);
                localStorage.setItem('userName', userName);
                checkLoginState();
                closeModal();
                showToast(`Welcome back, ${userName}!`);
            } else {
                loginError.style.display = 'block';
            }
        } catch (error) {
            console.error('Login Error:', error);
            showToast('Unable to connect to login server.');
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Login';
        }
    });

    // ── SCROLL TO TOP ──
    const scrollTopBtn = document.getElementById('scroll-top');
    scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
});
