// Global variables for multiple 3D scenes
let scenes = {};
let cameras = {};
let renderers = {};
let particleSystems = {};
let floatingShapes = {};
let activeScene = 'home';

    // Logo Click Functionality
function initLogoClick() {
    const logo = document.querySelector('.logo');
    
    if (logo) {
        logo.style.cursor = 'pointer';
        
        logo.addEventListener('click', function() {
            const homeSection = document.querySelector('#home');
            if (homeSection) {
                const offsetTop = homeSection.offsetTop - 80; // Account for navbar height
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    }
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initLogoClick();
    initAllThreeJS();
    initAnimations();
    initNavigation();
    initScrollEffects();
    initFormHandling();
    initResponsive();
});

// Initialize all 3D scenes
function initAllThreeJS() {
    const sectionIds = ['home', 'about', 'services', 'portfolio', 'contact'];
    
    sectionIds.forEach(sectionId => {
        initThreeJS(sectionId);
    });
    
    // Start animation loop
    animate();
}

// 3D Background with Three.js for each section
function initThreeJS(sectionId) {
    // Scene setup
    scenes[sectionId] = new THREE.Scene();
    cameras[sectionId] = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 1, 1000);
    cameras[sectionId].position.z = 500;

    // Renderer setup
    renderers[sectionId] = new THREE.WebGLRenderer({ 
        alpha: true, 
        antialias: true 
    });
    renderers[sectionId].setSize(window.innerWidth, window.innerHeight);
    renderers[sectionId].setPixelRatio(window.devicePixelRatio);
    document.getElementById(`three-container-${sectionId}`).appendChild(renderers[sectionId].domElement);

    // Create particle system for this scene
    createParticleSystem(sectionId);
    
    // Create floating geometric shapes for this scene
    createFloatingShapes(sectionId);
    
    // Initialize scroll effects for this scene
    initScroll3DEffects(sectionId);
}

function initScroll3DEffects(sectionId) {
    // Track scroll progress for 3D effects
    ScrollTrigger.create({
        trigger: `#${sectionId}`,
        start: "top center",
        end: "bottom center",
        onEnter: () => {
            // Show this scene's 3D background
            document.querySelectorAll('.three-container').forEach(container => {
                container.style.opacity = '0';
            });
            document.getElementById(`three-container-${sectionId}`).style.opacity = '1';
            activeScene = sectionId;
        },
        onLeave: () => {
            // Hide this scene's 3D background when leaving
            document.getElementById(`three-container-${sectionId}`).style.opacity = '0';
        },
        onEnterBack: () => {
            // Show this scene's 3D background when scrolling back
            document.querySelectorAll('.three-container').forEach(container => {
                container.style.opacity = '0';
            });
            document.getElementById(`three-container-${sectionId}`).style.opacity = '1';
            activeScene = sectionId;
        },
        onLeaveBack: () => {
            // Hide this scene's 3D background when scrolling back out
            document.getElementById(`three-container-${sectionId}`).style.opacity = '0';
        }
    });
}

function createParticleSystem(sectionId) {
    const particleCount = 800;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    // Different color palettes for each section
    const colorPalettes = {
        home: [
            new THREE.Color(0xFFD700), // Gold
            new THREE.Color(0x8A2BE2), // Purple
            new THREE.Color(0x1E90FF)  // Blue
        ],
        about: [
            new THREE.Color(0x00CED1), // Cyan
            new THREE.Color(0xFF6B35), // Orange
            new THREE.Color(0x4B0082)  // Indigo
        ],
        services: [
            new THREE.Color(0xFF1493), // Pink
            new THREE.Color(0x32CD32), // Lime Green
            new THREE.Color(0x9370DB)  // Medium Purple
        ],
        portfolio: [
            new THREE.Color(0xFF4500), // Orange Red
            new THREE.Color(0x20B2AA), // Light Sea Green
            new THREE.Color(0xDA70D6)  // Orchid
        ],
        contact: [
            new THREE.Color(0x00BFFF), // Deep Sky Blue
            new THREE.Color(0xFF6347), // Tomato
            new THREE.Color(0xBA55D3)  // Medium Orchid
        ]
    };

    const palette = colorPalettes[sectionId] || colorPalettes.home;

    for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        
        // Random positions in a sphere
        const radius = Math.random() * 400 + 100;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;
        
        positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
        positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
        positions[i3 + 2] = radius * Math.cos(phi);
        
        // Random colors from palette
        const color = palette[Math.floor(Math.random() * palette.length)];
        colors[i3] = color.r;
        colors[i3 + 1] = color.g;
        colors[i3 + 2] = color.b;
        
        // Random sizes
        sizes[i] = Math.random() * 2.5 + 0.5;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const material = new THREE.ShaderMaterial({
        uniforms: {
            time: { value: 0 },
            pixelRatio: { value: window.devicePixelRatio }
        },
        vertexShader: `
            attribute float size;
            attribute vec3 particleColor;
            varying vec3 vColor;
            uniform float time;
            
            void main() {
                vColor = color;
                vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                gl_PointSize = size * (300.0 / -mvPosition.z) * (1.0 + sin(time + position.x * 0.01) * 0.3);
                gl_Position = projectionMatrix * mvPosition;
            }
        `,
        fragmentShader: `
            varying vec3 vColor;
            
            void main() {
                float distanceToCenter = distance(gl_PointCoord, vec2(0.5));
                float alpha = 1.0 - smoothstep(0.0, 0.5, distanceToCenter);
                gl_FragColor = vec4(vColor, alpha * 0.6);
            }
        `,
        transparent: true,
        vertexColors: true,
        blending: THREE.AdditiveBlending
    });

    particleSystems[sectionId] = new THREE.Points(geometry, material);
    scenes[sectionId].add(particleSystems[sectionId]);
}

function createFloatingShapes(sectionId) {
    const shapes = [];
    const geometries = [
        new THREE.TetrahedronGeometry(15),
        new THREE.OctahedronGeometry(12),
        new THREE.IcosahedronGeometry(8),
        new THREE.DodecahedronGeometry(10)
    ];

    // Different shape counts for each section
    const shapeCounts = {
        home: 50,
        about: 32,
        services: 40,
        portfolio: 9,
        contact: 25
    };

    const count = shapeCounts[sectionId] || 8;

    for (let i = 0; i < count; i++) {
        const geometry = geometries[Math.floor(Math.random() * geometries.length)];
        const material = new THREE.MeshPhongMaterial({
            color: new THREE.Color().setHSL(Math.random(), 0.7, 0.5),
            transparent: true,
            opacity: 0.5,
            wireframe: true
        });

        const mesh = new THREE.Mesh(geometry, material);
        
        // Random positions
        mesh.position.x = (Math.random() - 0.5) * 600;
        mesh.position.y = (Math.random() - 0.5) * 600;
        mesh.position.z = (Math.random() - 0.5) * 600;
        
        // Random rotation speeds
        mesh.rotation.x = Math.random() * Math.PI;
        mesh.rotation.y = Math.random() * Math.PI;
        mesh.rotation.z = Math.random() * Math.PI;
        
        mesh.userData = {
            rotationSpeed: {
                x: (Math.random() - 0.5) * 0.008,
                y: (Math.random() - 0.5) * 0.008,
                z: (Math.random() - 0.5) * 0.008
            }
        };
        
        shapes.push(mesh);
        scenes[sectionId].add(mesh);
    }
    
    floatingShapes[sectionId] = shapes;
}

function animate() {
    requestAnimationFrame(animate);
    
    // Animate only the active scene
    if (scenes[activeScene] && cameras[activeScene] && renderers[activeScene]) {
        // Rotate particle system
        if (particleSystems[activeScene]) {
            particleSystems[activeScene].rotation.y += 0.001;
            particleSystems[activeScene].material.uniforms.time.value += 0.01;
        }
        
        // Animate floating shapes
        if (floatingShapes[activeScene]) {
            floatingShapes[activeScene].forEach(child => {
                if (child.userData && child.userData.rotationSpeed) {
                    child.rotation.x += child.userData.rotationSpeed.x;
                    child.rotation.y += child.userData.rotationSpeed.y;
                    child.rotation.z += child.userData.rotationSpeed.z;
                }
            });
        }
        
        // Mouse interaction
        cameras[activeScene].position.x += (mouseX - cameras[activeScene].position.x) * 0.03;
        cameras[activeScene].position.y += (-mouseY - cameras[activeScene].position.y) * 0.03;
        cameras[activeScene].lookAt(scenes[activeScene].position);
        
        renderers[activeScene].render(scenes[activeScene], cameras[activeScene]);
    }
}

// Mouse movement handler
let mouseX = 0, mouseY = 0;
let windowHalfX = window.innerWidth / 2;
let windowHalfY = window.innerHeight / 2;

document.addEventListener('mousemove', onDocumentMouseMove, false);
function onDocumentMouseMove(event) {
    mouseX = (event.clientX - windowHalfX) * 0.3;
    mouseY = (event.clientY - windowHalfY) * 0.3;
}

// Window resize handler
window.addEventListener('resize', onWindowResize, false);
function onWindowResize() {
    windowHalfX = window.innerWidth / 2;
    windowHalfY = window.innerHeight / 2;
    
    // Update all cameras and renderers
    Object.keys(cameras).forEach(sectionId => {
        cameras[sectionId].aspect = window.innerWidth / window.innerHeight;
        cameras[sectionId].updateProjectionMatrix();
        renderers[sectionId].setSize(window.innerWidth, window.innerHeight);
    });
}

// GSAP Animations
function initAnimations() {
    // Register ScrollTrigger
    gsap.registerPlugin(ScrollTrigger);
    
    // Hero text animation - with null checks
    const heroTitle = document.querySelector('.hero-title');
    if (heroTitle) {
        gsap.from(heroTitle, {
            opacity: 0,
            y: 50,
            duration: 1,
            ease: 'power3.out'
        });
    }
    
    const heroSubtitle = document.querySelector('.hero-subtitle');
    if (heroSubtitle) {
        gsap.from(heroSubtitle, {
            opacity: 0,
            y: 30,
            duration: 1,
            delay: 0.3,
            ease: 'power3.out'
        });
    }
    
    const heroButtons = document.querySelector('.hero-buttons');
    if (heroButtons) {
        gsap.from(heroButtons, {
            opacity: 0,
            y: 30,
            duration: 1,
            delay: 0.6,
            ease: 'power3.out'
        });
    }
    // Logo Click Functionality
function initLogoClick() {
    const logo = document.querySelector('.logo');
    
    if (logo) {
        logo.style.cursor = 'pointer';
        
        logo.addEventListener('click', function() {
            const homeSection = document.querySelector('#home');
            if (homeSection) {
                const offsetTop = homeSection.offsetTop - 80; // Account for navbar height
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    }
}
    
    // Floating cards animation - with null checks
    const floatingCards = document.querySelectorAll('.floating-card');
    if (floatingCards.length > 0) {
        gsap.from(floatingCards, {
            opacity: 0,
            y: 50,
            duration: 1,
            stagger: 0.2,
            delay: 0.9,
            ease: 'power3.out'
        });
    }
    
    // Scroll triggered animations - with null checks
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => {
        const sectionHeader = section.querySelector('.section-header');
        if (sectionHeader) {
            gsap.from(sectionHeader, {
                opacity: 0,
                y: 50,
                duration: 1,
                scrollTrigger: {
                    trigger: section,
                    start: 'top 80%',
                    end: 'bottom 20%',
                    toggleActions: 'play none none reverse'
                }
            });
        }
    });
    
    // Service cards animation - with null checks
    const serviceCards = document.querySelectorAll('.service-card');
    if (serviceCards.length > 0) {
        serviceCards.forEach(card => {
            gsap.from(card, {
                opacity: 0,
                y: 50,
                duration: 0.8,
                scrollTrigger: {
                    trigger: card,
                    start: 'top 80%',
                    end: 'bottom 20%',
                    toggleActions: 'play none none reverse'
                }
            });
        });
    }
    
    // Portfolio items animation - with null checks
    const portfolioItems = document.querySelectorAll('.portfolio-item');
    if (portfolioItems.length > 0) {
        portfolioItems.forEach(item => {
            gsap.from(item, {
                opacity: 0,
                scale: 0.9,
                duration: 0.8,
                scrollTrigger: {
                    trigger: item,
                    start: 'top 80%',
                    end: 'bottom 20%',
                    toggleActions: 'play none none reverse'
                }
            });
        });
    }
}

// Navigation functionality
function initNavigation() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    
    // Toggle mobile menu
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });
    
    // Close mobile menu when clicking a link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });
    
    // Smooth scrolling for navigation links
    navLinks.forEach(link => {
        console.log(`Link clicked: ${link.getAttribute('href')}`); // Debugging log
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            scrollToSection(targetId);
        });
    });
    
    // Update active nav link on scroll
    window.addEventListener('scroll', updateActiveNavLink);
}

function scrollToSection(targetId) {
    console.log(`Navigating to section: ${targetId}`); // Debugging log
    const targetSection = document.getElementById(targetId);
    if (targetSection) {
        const offsetTop = targetSection.offsetTop - 80; // Account for fixed navbar
        window.scrollTo({
            top: offsetTop,
            behavior: 'smooth'
        });
    }
}

function updateActiveNavLink() {
    const sections = document.querySelectorAll('.section');
    const navLinks = document.querySelectorAll('.nav-link');
    
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop - 100;
        const sectionHeight = section.clientHeight;
        
        if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').substring(1) === current) {
            link.classList.add('active');
        }
    });
}

// Scroll effects
function initScrollEffects() {
    // Counter animation for stats - with null checks
    const counters = document.querySelectorAll('.stat h4');
    if (counters.length > 0) {
        counters.forEach(counter => {
            const target = parseInt(counter.textContent.replace(/\D/g, ''));
            const suffix = counter.textContent.replace(/[0-9]/g, '');
            
            gsap.from(counter, {
                textContent: 0,
                duration: 2,
                ease: 'power2.out',
                snap: { textContent: 1 },
                scrollTrigger: {
                    trigger: counter,
                    start: 'top 80%',
                    end: 'bottom 20%',
                    toggleActions: 'play none none reverse'
                },
                onUpdate: function() {
                    counter.textContent = Math.ceil(counter.textContent) + suffix;
                }
            });
        });
    }
}

// Form handling with backend email integration
function initFormHandling() {
    const contactForm = document.getElementById('contactForm');
    
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const formData = new FormData(contactForm);
            const data = Object.fromEntries(formData);
            
            // Show loading state
            const submitBtn = contactForm.querySelector('.submit-btn');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
            submitBtn.disabled = true;
            
            try {
                // Send email via backend API
                const response = await fetch('http://localhost:3000/send-email/text', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        to: 'your-email@example.com', // Replace with your actual email
                        subject: `New Contact Form Submission - ${data.service || 'General Inquiry'}`,
                        text: `
Name: ${data.name}
Email: ${data.email}
Phone: ${data.phone || 'Not provided'}
Service: ${data.service || 'Not specified'}
Message: ${data.message}
                        
Submitted on: ${new Date().toLocaleString()}
                        `
                    })
                });
                
                const result = await response.json();
                
                if (result.success) {
                    // Success message
                    showNotification('✅ Message sent successfully! We\'ll get back to you soon.', 'success');
                    contactForm.reset();
                } else {
                    // Error message
                    showNotification('❌ Failed to send message. Please try again.', 'error');
                    console.error('Email error:', result.error);
                }
                
            } catch (error) {
                // Network or other error
                showNotification('❌ Connection error. Please check your internet connection.', 'error');
                console.error('Network error:', error);
            } finally {
                // Reset button state
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        });
    }
}

// Notification system
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">×</button>
    `;
    
    // Add styles if not already present
    if (!document.querySelector('#notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 15px 20px;
                border-radius: 8px;
                color: white;
                font-weight: 500;
                z-index: 10000;
                display: flex;
                align-items: center;
                gap: 10px;
                max-width: 400px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                animation: slideIn 0.3s ease;
            }
            
            .notification-success { background: linear-gradient(135deg, #10b981, #059669); }
            .notification-error { background: linear-gradient(135deg, #ef4444, #dc2626); }
            .notification-info { background: linear-gradient(135deg, #3b82f6, #2563eb); }
            
            .notification button {
                background: none;
                border: none;
                color: white;
                font-size: 18px;
                cursor: pointer;
                padding: 0;
                margin-left: 10px;
            }
            
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(styles);
    }
    
    document.body.appendChild(notification);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// Email service utility functions
window.EmailService = {
    async sendContactEmail(formData) {
        try {
            const response = await fetch('http://localhost:3000/send-email/text', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    to: 'your-email@example.com', // Replace with your actual email
                    subject: `New Contact Form Submission - ${formData.service || 'General Inquiry'}`,
                    text: this.formatContactEmail(formData)
                })
            });
            
            return await response.json();
        } catch (error) {
            return { success: false, error: error.message };
        }
    },
    
    formatContactEmail(data) {
        return `
Name: ${data.name}
Email: ${data.email}
Phone: ${data.phone || 'Not provided'}
Service: ${data.service || 'Not specified'}
Message: ${data.message}

Submitted on: ${new Date().toLocaleString()}
IP Address: ${this.getClientIP()}
User Agent: ${navigator.userAgent}
        `;
    },
    
    getClientIP() {
        // This is a simplified version - real IP detection would need server-side handling
        return 'Client IP not available (requires server-side implementation)';
    },
    
    async testConnection() {
        try {
            const response = await fetch('http://localhost:3000/verify-connection');
            return await response.json();
        } catch (error) {
            return { success: false, error: 'Connection failed' };
        }
    }
};

// Responsive handling
function initResponsive() {
    // Mobile menu close on outside click
    document.addEventListener('click', (e) => {
        const navMenu = document.querySelector('.nav-menu');
        const hamburger = document.querySelector('.hamburger');
        
        if (!navMenu.contains(e.target) && !hamburger.contains(e.target)) {
            navMenu.classList.remove('active');
            hamburger.classList.remove('active');
        }
    });
    
    // Adjust animations for mobile
    if (window.innerWidth <= 768) {
        gsap.set('.hero-content', { gridTemplateColumns: '1fr' });
    }
}

// Utility functions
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

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, observerOptions);

// Observe elements for animations
document.addEventListener('DOMContentLoaded', () => {
    const animatedElements = document.querySelectorAll('.fade-in, .slide-in-left, .slide-in-right');
    animatedElements.forEach(el => observer.observe(el));
});

// Preloader
window.addEventListener('load', () => {
    const loadingOverlay = document.querySelector('.loading-overlay');
    if (loadingOverlay) {
        loadingOverlay.style.opacity = '0';
        setTimeout(() => {
            loadingOverlay.style.display = 'none';
        }, 500);
    }
});

// Smooth scroll for CTA buttons
window.scrollToSection = function(targetId) {
    const targetSection = document.getElementById(targetId);
    if (targetSection) {
        const offsetTop = targetSection.offsetTop - 80;
        window.scrollTo({
            top: offsetTop,
            behavior: 'smooth'
        });
    }
};

// Service card interactions
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('service-cta')) {
        const serviceCard = e.target.closest('.service-card');
        const serviceType = serviceCard.dataset.service;
        
        // Scroll to contact form with service pre-selected
        const serviceSelect = document.getElementById('service');
        if (serviceSelect) {
            serviceSelect.value = serviceType;
        }
        scrollToSection('contact');
    }
});

// Portfolio filter functionality
function initPortfolioFilter() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const portfolioItems = document.querySelectorAll('.portfolio-item');
    
    if (filterBtns.length > 0 && portfolioItems.length > 0) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const filter = btn.dataset.filter;
                
                // Update active button
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                // Filter items
                portfolioItems.forEach(item => {
                    const category = item.dataset.category;
                    
                    if (filter === 'all' || category === filter) {
                        item.style.display = 'block';
                        gsap.from(item, {
                            opacity: 0,
                            scale: 0.9,
                            duration: 0.5,
                            ease: 'power2.out'
                        });
                    } else {
                        item.style.display = 'none';
                    }
                });
            });
        });
    }
}

// Initialize portfolio filter
document.addEventListener('DOMContentLoaded', initPortfolioFilter);

// Performance optimization
function optimizePerformance() {
    // Reduce particle count on mobile
    if (window.innerWidth <= 768) {
        Object.keys(particleSystems).forEach(sectionId => {
            if (particleSystems[sectionId]) {
                particleSystems[sectionId].material.uniforms.pixelRatio.value = 0.5;
            }
        });
    }
}

// Run performance optimization
window.addEventListener('resize', optimizePerformance);
optimizePerformance();

// Export functions for global access
window.IlluminateDigital = {
    scrollToSection,
    initPortfolioFilter
};



