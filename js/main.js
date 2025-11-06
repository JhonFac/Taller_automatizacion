// ============================================
// MAIN.JS - Entry Point and Navigation
// ============================================

import { initArquitectura } from './arquitectura.js';
import { initScadaSimulator } from './scada-simulator.js';

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  try {
    console.log('Inicializando aplicación SCADA...');
    
    // Initialize navigation
    initNavigation();
    
    // Initialize all modules
    console.log('Inicializando arquitectura...');
    initArquitectura();
    
    console.log('Inicializando simulador...');
    initScadaSimulator();
    
    // Smooth scroll for navigation links
    initSmoothScroll();
    
    // Add scroll animations
    initScrollAnimations();
    
    console.log('Aplicación SCADA inicializada correctamente');
  } catch (error) {
    console.error('Error al inicializar la aplicación:', error);
    alert('Error al cargar la aplicación. Por favor, verifica la consola para más detalles.');
  }
});

// ============================================
// NAVIGATION
// ============================================

function initNavigation() {
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.querySelector('.nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');
  
  // Mobile menu toggle
  if (navToggle) {
    navToggle.addEventListener('click', () => {
      navMenu.classList.toggle('active');
    });
  }
  
  // Close mobile menu when clicking a link
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('active');
    });
  });
  
  // Highlight active section on scroll
  window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('.section');
    const scrollPos = window.scrollY + 100;
    
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      const sectionId = section.getAttribute('id');
      
      if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          }
        });
      }
    });
  });
}

// ============================================
// SMOOTH SCROLL
// ============================================

function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
}

// ============================================
// SCROLL ANIMATIONS
// ============================================

function initScrollAnimations() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }
    });
  }, observerOptions);
  
  // Observe all sections
  document.querySelectorAll('.section').forEach(section => {
    observer.observe(section);
  });
}

// ============================================
// KEYBOARD SHORTCUTS
// ============================================

document.addEventListener('keydown', (e) => {
  // Space bar toggles pump (when in simulator section)
  if (e.code === 'Space' && isInViewport(document.getElementById('simulador'))) {
    e.preventDefault();
    const btnBomba = document.getElementById('btnBomba');
    if (btnBomba) {
      btnBomba.click();
    }
  }
  
  // R key resets alarm
  if (e.code === 'KeyR' && isInViewport(document.getElementById('simulador'))) {
    const btnResetAlarma = document.getElementById('btnResetAlarma');
    if (btnResetAlarma && btnResetAlarma.style.display !== 'none') {
      btnResetAlarma.click();
    }
  }
});

function isInViewport(element) {
  if (!element) return false;
  const rect = element.getBoundingClientRect();
  return (
    rect.top >= 0 &&
    rect.left >= 0 &&
    rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
    rect.right <= (window.innerWidth || document.documentElement.clientWidth)
  );
}

