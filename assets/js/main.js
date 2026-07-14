(function() {
  'use strict';

  const state = {
    theme: localStorage.getItem('portfolio-theme') || 'light',
    portfolioData: null,
    resumeData: null
  };

  // --- DATA LOADING ---
  async function loadJSON(url) {
    try {
      const res = await fetch(url + '?v=' + Date.now());
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } catch (e) {
      // Try localStorage fallback
      const key = url.includes('portfolio') ? 'portfolio-data' : 'resume-data';
      const cached = localStorage.getItem(key);
      if (cached) return JSON.parse(cached);
      console.warn('Could not load', url, e);
      return null;
    }
  }

  async function loadData() {
    state.portfolioData = await loadJSON('assets/data/portfolio.json');
    state.resumeData = await loadJSON('assets/data/resume.json');
    // Check for CMS overrides
    const cmsData = localStorage.getItem('portfolio-data');
    if (cmsData) {
      try {
        const parsed = JSON.parse(cmsData);
        state.portfolioData = { ...state.portfolioData, ...parsed };
      } catch(e) {}
    }
    const cmsResume = localStorage.getItem('resume-data');
    if (cmsResume) {
      try {
        state.resumeData = JSON.parse(cmsResume);
      } catch(e) {}
    }
  }

  // --- SEO ---
  function updateSEO(data) {
    if (!data) return;
    const s = data.site;
    if (!s) return;
    document.title = s.title || document.title;
    document.getElementById('seo-title') && (document.getElementById('seo-title').textContent = s.title);
    document.getElementById('seo-desc') && (document.getElementById('seo-desc').setAttribute('content', s.description));
    document.getElementById('og-url') && (document.getElementById('og-url').setAttribute('content', s.url));
    document.getElementById('og-title') && (document.getElementById('og-title').setAttribute('content', s.title));
    document.getElementById('og-desc') && (document.getElementById('og-desc').setAttribute('content', s.description));
    document.getElementById('tw-title') && (document.getElementById('tw-title').setAttribute('content', s.title));
    document.getElementById('tw-desc') && (document.getElementById('tw-desc').setAttribute('content', s.description));
    // Update JSON-LD
    const ld = document.getElementById('json-ld');
    if (ld && data.hero) {
      try {
        const parsed = JSON.parse(ld.textContent);
        parsed.name = data.hero.name;
        parsed.url = s.url;
        if (data.hero.social) {
          parsed.sameAs = data.hero.social.map(s => s.url);
        }
        ld.textContent = JSON.stringify(parsed, null, 2);
      } catch(e) {}
    }
  }

  // --- HERO ---
  function renderHero(data) {
    if (!data || !data.hero) return;
    const h = data.hero;
    getEl('heroGreeting') && (getEl('heroGreeting').textContent = h.greeting || '');
    getEl('heroName') && (getEl('heroName').textContent = h.name || '');
    getEl('heroTagline') && (getEl('heroTagline').textContent = h.tagline || '');
    getEl('heroBio') && (getEl('heroBio').textContent = h.bio || '');
    // Avatar
    const avatar = getEl('heroAvatar');
    if (avatar && h.name) {
      const initials = h.name.split(' ').map(n => n[0]).join('').toUpperCase();
      avatar.textContent = initials;
    }
    // CTA buttons
    const actions = getEl('heroActions');
    if (actions && h.cta) {
      actions.innerHTML = '';
      if (h.cta.primary) {
        const a = document.createElement('a');
        a.href = h.cta.primary.link || '#';
        a.className = 'btn btn-primary';
        a.textContent = h.cta.primary.text || 'View My Work';
        actions.appendChild(a);
      }
      if (h.cta.secondary) {
        const a = document.createElement('a');
        a.href = h.cta.secondary.link || '#';
        a.className = 'btn btn-outline';
        a.textContent = h.cta.secondary.text || 'Resume';
        actions.appendChild(a);
      }
    }
    // Social
    const social = getEl('heroSocial');
    if (social && h.social) {
      social.innerHTML = '';
      h.social.forEach(s => {
        const a = document.createElement('a');
        a.href = s.url;
        a.target = '_blank';
        a.rel = 'noopener';
        a.setAttribute('aria-label', s.platform);
        a.innerHTML = getSocialIcon(s.icon);
        social.appendChild(a);
      });
    }
  }

  function getSocialIcon(icon) {
    const icons = {
      github: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>',
      linkedin: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',
      twitter: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>'
    };
    return icons[icon] || '';
  }

  // --- ABOUT ---
  function renderAbout(data) {
    if (!data || !data.about) return;
    const a = data.about;
    getEl('aboutTitle') && (getEl('aboutTitle').innerHTML = (a.title || 'About Me') + ' <span class="highlight">—</span>');
    getEl('aboutContent') && (getEl('aboutContent').textContent = a.content || '');
    const stats = getEl('statsGrid');
    if (stats && a.stats) {
      stats.innerHTML = '';
      a.stats.forEach(s => {
        const div = document.createElement('div');
        div.className = 'stat-card';
        div.innerHTML = `<span class="stat-value">${s.value}</span><span class="stat-label">${s.label}</span>`;
        stats.appendChild(div);
      });
    }
  }

  // --- SKILLS ---
  function renderSkills(data) {
    const grid = getEl('skillsGrid');
    if (!grid || !data || !data.skills) return;
    grid.innerHTML = '';
    data.skills.forEach(skill => {
      const card = document.createElement('div');
      card.className = 'skill-card animate-on-scroll';
      card.innerHTML = `
        <div class="skill-header">
          <span class="skill-name">${skill.name}</span>
          <span class="skill-level">${skill.level}%</span>
        </div>
        <div class="skill-bar">
          <div class="skill-fill" data-width="${skill.level}"></div>
        </div>
      `;
      grid.appendChild(card);
    });
    // Animate skill bars on scroll
    setTimeout(animateSkillBars, 500);
  }

  function animateSkillBars() {
    document.querySelectorAll('.skill-fill').forEach(bar => {
      const rect = bar.getBoundingClientRect();
      if (rect.top < window.innerHeight - 100) {
        bar.style.width = bar.getAttribute('data-width') + '%';
      }
    });
  }

  // --- PROJECTS ---
  function renderProjects(data) {
    const grid = getEl('projectsGrid');
    if (!grid || !data || !data.projects) return;
    grid.innerHTML = '';
    data.projects.forEach(project => {
      const card = document.createElement('div');
      card.className = 'project-card animate-on-scroll';
      card.dataset.category = project.category || 'fullstack';
      card.innerHTML = `
        <div class="project-image" style="background:linear-gradient(135deg,${getGradientColor(project.id)},var(--secondary))">
          ${project.title.charAt(0)}
        </div>
        <div class="project-body">
          <div class="project-tags">
            ${project.tech.map(t => `<span class="project-tag">${t}</span>`).join('')}
          </div>
          <h3 class="project-title">${project.title}</h3>
          <p class="project-desc">${project.description}</p>
          <div class="project-links">
            ${project.liveUrl ? `<a href="${project.liveUrl}" target="_blank" rel="noopener">🔗 Live Demo</a>` : ''}
            ${project.repoUrl ? `<a href="${project.repoUrl}" target="_blank" rel="noopener">💻 Source Code</a>` : ''}
          </div>
        </div>
      `;
      grid.appendChild(card);
    });
    setupFilter();
  }

  function getGradientColor(id) {
    const colors = ['#6c63ff', '#f50057', '#00bcd4', '#ff9800', '#4caf50', '#e91e63'];
    return colors[(id || 1) % colors.length];
  }

  function setupFilter() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.filter;
        document.querySelectorAll('.project-card').forEach(card => {
          if (filter === 'all' || card.dataset.category === filter) {
            card.style.display = 'block';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  // --- TESTIMONIALS ---
  function renderTestimonials(data) {
    const grid = getEl('testimonialsGrid');
    if (!grid || !data || !data.testimonials) return;
    grid.innerHTML = '';
    data.testimonials.forEach(t => {
      const card = document.createElement('div');
      card.className = 'testimonial-card animate-on-scroll';
      const initials = t.name.split(' ').map(n => n[0]).join('');
      card.innerHTML = `
        <p class="testimonial-text">${t.text}</p>
        <div class="testimonial-author">
          <div class="testimonial-avatar">${initials}</div>
          <div>
            <div class="testimonial-name">${t.name}</div>
            <div class="testimonial-role">${t.role || ''}</div>
          </div>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  // --- CONTACT ---
  function renderContact(data) {
    if (!data || !data.contact) return;
    const c = data.contact;
    const info = getEl('contactInfo');
    if (info) {
      info.innerHTML = '';
      const items = [
        { icon: '✉', label: 'Email', value: c.email },
        { icon: '📞', label: 'Phone', value: c.phone },
        { icon: '📍', label: 'Location', value: c.location }
      ];
      items.forEach(item => {
        const div = document.createElement('div');
        div.className = 'contact-item';
        div.innerHTML = `
          <div class="contact-icon">${item.icon}</div>
          <div>
            <div class="contact-item-label">${item.label}</div>
            <div class="contact-item-value">${item.value || ''}</div>
          </div>
        `;
        info.appendChild(div);
      });
    }
  }

  // --- RESUME PAGE ---
  function renderResume(data) {
    if (!data) return;
    const p = data.personal;
    if (p) {
      getEl('resumeName') && (getEl('resumeName').textContent = p.name || '');
      getEl('resumeTitle') && (getEl('resumeTitle').textContent = p.title || '');
      const contact = getEl('resumeContact');
      if (contact) {
        contact.innerHTML = `
          <span>✉ ${p.email || ''}</span>
          <span>📞 ${p.phone || ''}</span>
          <span>📍 ${p.location || ''}</span>
          <span>🌐 ${p.website || ''}</span>
        `;
      }
      const summary = getEl('resumeSummary');
      if (summary && p.summary) {
        summary.querySelector('p') && (summary.querySelector('p').textContent = p.summary);
      }
    }
    // Experience
    renderTimeline('experienceTimeline', data.experience, ['company', 'position', 'startDate', 'endDate', 'description', 'highlights']);
    // Education
    renderTimeline('educationTimeline', data.education, ['institution', 'degree', 'startDate', 'endDate', 'gpa', 'activities'], true);
    // Certifications
    renderTimeline('certTimeline', data.certifications, ['name', 'issuer', 'date']);
    // Languages
    const langList = getEl('languageList');
    if (langList && data.languages) {
      langList.innerHTML = data.languages.map(l => `<span>${l.language} (${l.proficiency})</span>`).join('');
    }
    // Interests
    const intList = getEl('interestList');
    if (intList && data.interests) {
      intList.innerHTML = data.interests.map(i => `<span>${i}</span>`).join('');
    }
  }

  function renderTimeline(elementId, items, fields, isEducation) {
    const el = getEl(elementId);
    if (!el || !items) return;
    el.innerHTML = '';
    items.forEach(item => {
      const div = document.createElement('div');
      div.className = 'timeline-item animate-on-scroll';
      let highlights = '';
      if (item.highlights && item.highlights.length) {
        highlights = `<ul class="timeline-highlights">${item.highlights.map(h => `<li>${h}</li>`).join('')}</ul>`;
      }
      let activities = '';
      if (item.activities && item.activities.length) {
        activities = `<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;">${item.activities.map(a => `<span style="padding:4px 12px;border-radius:50px;background:rgba(108,99,255,0.1);color:var(--primary);font-size:0.8rem;">${a}</span>`).join('')}</div>`;
      }
      div.innerHTML = `
        <div class="timeline-date">${item.startDate || ''} — ${item.endDate || ''}</div>
        <div class="timeline-company">${item[fields[0]] || ''}</div>
        <div class="timeline-position">${item[fields[1]] || ''}</div>
        ${item.description ? `<div class="timeline-desc">${item.description}</div>` : ''}
        ${item.gpa ? `<div style="color:var(--text-light);font-size:0.9rem;">GPA: ${item.gpa}</div>` : ''}
        ${highlights}
        ${activities}
      `;
      el.appendChild(div);
    });
  }

  // --- THEME ---
  function initTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    const btn = getEl('themeToggle');
    if (btn) btn.textContent = state.theme === 'dark' ? '☀️' : '🌙';
  }

  function toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('portfolio-theme', state.theme);
    document.documentElement.setAttribute('data-theme', state.theme);
    const btn = getEl('themeToggle');
    if (btn) btn.textContent = state.theme === 'dark' ? '☀️' : '🌙';
  }

  // --- NAV ---
  function initNav() {
    const hamburger = getEl('hamburger');
    const navLinks = getEl('navLinks');
    if (hamburger && navLinks) {
      hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('open');
      });
      navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
          hamburger.classList.remove('active');
          navLinks.classList.remove('open');
        });
      });
    }
    // Nav scroll effect
    window.addEventListener('scroll', () => {
      const navbar = document.querySelector('.navbar');
      if (navbar) {
        navbar.classList.toggle('scrolled', window.scrollY > 50);
      }
    });
    // Active nav link
    const sections = document.querySelectorAll('section[id]');
    window.addEventListener('scroll', () => {
      let current = '';
      sections.forEach(section => {
        const top = section.offsetTop - 150;
        if (window.scrollY >= top) current = section.id;
      });
      navLinks.querySelectorAll('a[href^="#"]').forEach(a => {
        a.classList.toggle('active', a.getAttribute('href') === '#' + current);
      });
    });
  }

  // --- SCROLL ANIMATIONS ---
  function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          // Trigger skill bars
          if (entry.target.querySelector('.skill-fill')) {
            entry.target.querySelectorAll('.skill-fill').forEach(bar => {
              bar.style.width = bar.getAttribute('data-width') + '%';
            });
          }
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
    document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));
  }

  // --- CONTACT FORM ---
  function initContactForm() {
    const form = getEl('contactForm');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;
      form.querySelectorAll('[required]').forEach(input => {
        const error = input.parentElement.querySelector('.form-error');
        if (!input.value.trim()) {
          valid = false;
          if (error) error.style.display = 'block';
          input.style.borderColor = '#ef4444';
        } else {
          if (error) error.style.display = 'none';
          input.style.borderColor = '';
          if (input.type === 'email' && !isValidEmail(input.value)) {
            valid = false;
            if (error) error.style.display = 'block';
          }
        }
      });
      if (valid) {
        const btn = form.querySelector('.btn');
        btn.textContent = '✓ Message Sent!';
        btn.style.background = '#10b981';
        setTimeout(() => {
          btn.textContent = 'Send Message →';
          btn.style.background = '';
          form.reset();
        }, 3000);
      }
    });
    form.querySelectorAll('input, textarea').forEach(input => {
      input.addEventListener('input', () => {
        const error = input.parentElement.querySelector('.form-error');
        if (error) error.style.display = 'none';
        input.style.borderColor = '';
      });
    });
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  // --- TYPING EFFECT ---
  function initTypingEffect() {
    const el = getEl('typingText');
    if (!el) return;
    const phrases = ['& UI/UX Designer', '& Problem Solver', '& Tech Enthusiast', '& Open Source Contributor'];
    let index = 0;
    setInterval(() => {
      index = (index + 1) % phrases.length;
      el.textContent = phrases[index];
    }, 4000);
  }

  // --- UTILITY ---
  function getEl(id) { return document.getElementById(id); }

  // --- INIT ---
  async function init() {
    initTheme();
    initNav();
    initScrollAnimations();
    initContactForm();
    initTypingEffect();

    const themeBtn = getEl('themeToggle');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

    await loadData();

    if (document.querySelector('.resume')) {
      renderResume(state.resumeData);
    } else {
      updateSEO(state.portfolioData);
      renderHero(state.portfolioData);
      renderAbout(state.portfolioData);
      renderSkills(state.portfolioData);
      renderProjects(state.portfolioData);
      renderTestimonials(state.portfolioData);
      renderContact(state.portfolioData);
      // Footer year
      const ft = getEl('footerText');
      if (ft) ft.textContent = ft.textContent.replace('2026', new Date().getFullYear());
    }
  }

  if (document.readyState !== 'loading') {
    init();
  } else {
    document.addEventListener('DOMContentLoaded', init);
  }
})();
