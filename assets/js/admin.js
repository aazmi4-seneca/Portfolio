(function() {
  'use strict';

  const ADMIN_USER = 'admin';
  const ADMIN_PASS = 'admin123';
  const STORAGE_KEY = 'portfolio-data';
  const RESUME_KEY = 'resume-data';

  let portfolioData = null;
  let resumeData = null;

  // --- AUTH ---
  function checkAuth() {
    if (sessionStorage.getItem('admin-auth') !== 'true') {
      if (document.getElementById('loginForm')) return;
      window.location.href = 'login.html';
    }
  }

  function initLogin() {
    const form = document.getElementById('loginForm');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const user = document.getElementById('username').value.trim();
      const pass = document.getElementById('password').value.trim();
      if (user === ADMIN_USER && pass === ADMIN_PASS) {
        sessionStorage.setItem('admin-auth', 'true');
        window.location.href = 'dashboard.html';
      } else {
        document.getElementById('loginError').style.display = 'block';
      }
    });
  }

  // --- DATA LOADING ---
  async function loadData() {
    try {
      const res = await fetch('../assets/data/portfolio.json?v=' + Date.now());
      if (res.ok) portfolioData = await res.json();
    } catch(e) {}

    try {
      const res = await fetch('../assets/data/resume.json?v=' + Date.now());
      if (res.ok) resumeData = await res.json();
    } catch(e) {}

    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        portfolioData = deepMerge(portfolioData || {}, parsed);
      } catch(e) {}
    }
    const savedResume = localStorage.getItem(RESUME_KEY);
    if (savedResume) {
      try { resumeData = JSON.parse(savedResume); } catch(e) {}
    }

    if (!portfolioData) portfolioData = { site: {}, hero: {}, about: {}, skills: [], projects: [], testimonials: [], contact: {} };
    if (!resumeData) resumeData = { personal: {}, experience: [], education: [], certifications: [], languages: [], interests: [] };
  }

  function deepMerge(target, source) {
    const result = { ...target };
    for (const key of Object.keys(source)) {
      if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
        result[key] = deepMerge(target[key] || {}, source[key]);
      } else {
        result[key] = source[key];
      }
    }
    return result;
  }

  function savePortfolio() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(portfolioData));
    showToast('Portfolio data saved!');
  }

  function saveResume() {
    localStorage.setItem(RESUME_KEY, JSON.stringify(resumeData));
    showToast('Resume data saved!');
  }

  // --- NAVIGATION ---
  function initNav() {
    const links = document.querySelectorAll('.admin-nav a[data-section]');
    links.forEach(link => {
      link.addEventListener('click', () => {
        links.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
        const section = document.getElementById('section-' + link.dataset.section);
        if (section) section.classList.add('active');
      });
    });
    const logout = document.getElementById('logoutBtn');
    if (logout) {
      logout.addEventListener('click', () => {
        sessionStorage.removeItem('admin-auth');
        window.location.href = 'login.html';
      });
    }
  }

  // --- TOAST ---
  function showToast(msg, isError) {
    const toast = document.getElementById('adminToast');
    if (!toast) return;
    toast.textContent = msg;
    toast.className = 'admin-toast show' + (isError ? ' error' : '');
    setTimeout(() => toast.classList.remove('show'), 3000);
  }

  // --- PROFILE ---
  window.saveProfile = function() {
    const fields = {
      'siteTitle': 'site.title',
      'siteDesc': 'site.description',
      'heroName': 'hero.name',
      'heroTagline': 'hero.tagline',
      'heroBio': 'hero.bio',
      'contactEmail': 'contact.email',
      'aboutContent': 'about.content'
    };
    for (const [id, path] of Object.entries(fields)) {
      const el = document.getElementById('edit-' + id);
      if (!el) continue;
      const parts = path.split('.');
      if (parts.length === 2) {
        if (!portfolioData[parts[0]]) portfolioData[parts[0]] = {};
        portfolioData[parts[0]][parts[1]] = el.value;
      }
    }
    savePortfolio();
  };

  function loadProfile() {
    const fields = {
      'siteTitle': 'site.title',
      'siteDesc': 'site.description',
      'heroName': 'hero.name',
      'heroTagline': 'hero.tagline',
      'heroBio': 'hero.bio',
      'contactEmail': 'contact.email',
      'aboutContent': 'about.content'
    };
    for (const [id, path] of Object.entries(fields)) {
      const el = document.getElementById('edit-' + id);
      if (!el) continue;
      const parts = path.split('.');
      let val = portfolioData;
      for (const p of parts) val = val ? val[p] : '';
      el.value = val || '';
    }
  }

  // --- PROJECTS ---
  function renderProjects() {
    const tbody = document.getElementById('projectsTableBody');
    if (!tbody) return;
    const projects = portfolioData.projects || [];
    tbody.innerHTML = projects.map(p => `
      <tr>
        <td>${p.title || ''}</td>
        <td>${p.category || ''}</td>
        <td class="admin-actions">
          <button class="btn-edit" onclick="editProject(${p.id})">Edit</button>
          <button class="btn-delete" onclick="deleteProject(${p.id})">Delete</button>
        </td>
      </tr>
    `).join('');
  }

  window.showAddProject = function() {
    document.getElementById('projectForm').style.display = 'block';
    document.getElementById('projectFormTitle').textContent = 'Add Project';
    document.getElementById('edit-projectId').value = '';
    document.getElementById('edit-projectTitle').value = '';
    document.getElementById('edit-projectDesc').value = '';
    document.getElementById('edit-projectTech').value = '';
    document.getElementById('edit-projectCategory').value = 'fullstack';
    document.getElementById('edit-projectLive').value = '';
    document.getElementById('edit-projectRepo').value = '';
  };

  window.cancelProjectForm = function() {
    document.getElementById('projectForm').style.display = 'none';
  };

  window.saveProject = function() {
    const id = document.getElementById('edit-projectId').value;
    const project = {
      title: document.getElementById('edit-projectTitle').value.trim(),
      description: document.getElementById('edit-projectDesc').value.trim(),
      tech: document.getElementById('edit-projectTech').value.split(',').map(t => t.trim()).filter(Boolean),
      category: document.getElementById('edit-projectCategory').value,
      liveUrl: document.getElementById('edit-projectLive').value.trim(),
      repoUrl: document.getElementById('edit-projectRepo').value.trim()
    };
    if (!project.title) { showToast('Title is required', true); return; }
    if (id) {
      Object.assign(portfolioData.projects.find(p => p.id == id) || {}, project);
    } else {
      project.id = Date.now();
      project.image = '';
      project.featured = false;
      portfolioData.projects.push(project);
    }
    savePortfolio();
    renderProjects();
    document.getElementById('projectForm').style.display = 'none';
  };

  window.editProject = function(id) {
    const p = portfolioData.projects.find(x => x.id === id);
    if (!p) return;
    document.getElementById('projectForm').style.display = 'block';
    document.getElementById('projectFormTitle').textContent = 'Edit Project';
    document.getElementById('edit-projectId').value = id;
    document.getElementById('edit-projectTitle').value = p.title || '';
    document.getElementById('edit-projectDesc').value = p.description || '';
    document.getElementById('edit-projectTech').value = (p.tech || []).join(', ');
    document.getElementById('edit-projectCategory').value = p.category || 'fullstack';
    document.getElementById('edit-projectLive').value = p.liveUrl || '';
    document.getElementById('edit-projectRepo').value = p.repoUrl || '';
  };

  window.deleteProject = function(id) {
    if (!confirm('Delete this project?')) return;
    portfolioData.projects = portfolioData.projects.filter(p => p.id !== id);
    savePortfolio();
    renderProjects();
  };

  // --- SKILLS ---
  function renderSkills() {
    const tbody = document.getElementById('skillsTableBody');
    if (!tbody) return;
    const skills = portfolioData.skills || [];
    tbody.innerHTML = skills.map((s, i) => `
      <tr>
        <td>${s.name || ''}</td>
        <td>${s.level || 0}%</td>
        <td>${s.category || ''}</td>
        <td class="admin-actions">
          <button class="btn-delete" onclick="deleteSkill(${i})">Delete</button>
        </td>
      </tr>
    `).join('');
  }

  window.saveSkill = function() {
    const name = document.getElementById('edit-skillName').value.trim();
    const level = parseInt(document.getElementById('edit-skillLevel').value);
    const category = document.getElementById('edit-skillCategory').value;
    if (!name || !level) { showToast('Name and level required', true); return; }
    portfolioData.skills.push({ name, level, category });
    savePortfolio();
    renderSkills();
    document.getElementById('edit-skillName').value = '';
    document.getElementById('edit-skillLevel').value = '';
  };

  window.deleteSkill = function(index) {
    if (!confirm('Delete this skill?')) return;
    portfolioData.skills.splice(index, 1);
    savePortfolio();
    renderSkills();
  };

  // --- EXPERIENCE ---
  function renderExperience() {
    const tbody = document.getElementById('expTableBody');
    if (!tbody) return;
    const exp = resumeData.experience || [];
    tbody.innerHTML = exp.map(e => `
      <tr>
        <td>${e.company || ''}</td>
        <td>${e.position || ''}</td>
        <td class="admin-actions">
          <button class="btn-edit" onclick="editExperience(${e.id})">Edit</button>
          <button class="btn-delete" onclick="deleteExperience(${e.id})">Delete</button>
        </td>
      </tr>
    `).join('');
  }

  window.saveExperience = function() {
    const id = document.getElementById('edit-expId').value;
    const item = {
      company: document.getElementById('edit-expCompany').value.trim(),
      position: document.getElementById('edit-expPosition').value.trim(),
      startDate: document.getElementById('edit-expStart').value.trim(),
      endDate: document.getElementById('edit-expEnd').value.trim(),
      description: document.getElementById('edit-expDesc').value.trim(),
      highlights: document.getElementById('edit-expHighlights').value.split('\n').map(h => h.trim()).filter(Boolean)
    };
    if (!item.company) { showToast('Company is required', true); return; }
    if (id) {
      Object.assign(resumeData.experience.find(e => e.id == id) || {}, item);
    } else {
      item.id = Date.now();
      item.location = '';
      resumeData.experience.push(item);
    }
    saveResume();
    renderExperience();
    document.getElementById('edit-expId').value = '';
    document.getElementById('edit-expCompany').value = '';
    document.getElementById('edit-expPosition').value = '';
    document.getElementById('edit-expStart').value = '';
    document.getElementById('edit-expEnd').value = '';
    document.getElementById('edit-expDesc').value = '';
    document.getElementById('edit-expHighlights').value = '';
  };

  window.editExperience = function(id) {
    const e = resumeData.experience.find(x => x.id === id);
    if (!e) return;
    document.getElementById('edit-expId').value = id;
    document.getElementById('edit-expCompany').value = e.company || '';
    document.getElementById('edit-expPosition').value = e.position || '';
    document.getElementById('edit-expStart').value = e.startDate || '';
    document.getElementById('edit-expEnd').value = e.endDate || '';
    document.getElementById('edit-expDesc').value = e.description || '';
    document.getElementById('edit-expHighlights').value = (e.highlights || []).join('\n');
    document.getElementById('section-experience').scrollIntoView({ behavior: 'smooth' });
  };

  window.deleteExperience = function(id) {
    if (!confirm('Delete this experience?')) return;
    resumeData.experience = resumeData.experience.filter(e => e.id !== id);
    saveResume();
    renderExperience();
  };

  // --- EDUCATION ---
  function renderEducation() {
    const tbody = document.getElementById('eduTableBody');
    if (!tbody) return;
    const edu = resumeData.education || [];
    tbody.innerHTML = edu.map(e => `
      <tr>
        <td>${e.institution || ''}</td>
        <td>${e.degree || ''}</td>
        <td class="admin-actions">
          <button class="btn-edit" onclick="editEducation(${e.id})">Edit</button>
          <button class="btn-delete" onclick="deleteEducation(${e.id})">Delete</button>
        </td>
      </tr>
    `).join('');
  }

  window.saveEducation = function() {
    const item = {
      institution: document.getElementById('edit-eduInstitution').value.trim(),
      degree: document.getElementById('edit-eduDegree').value.trim(),
      startDate: document.getElementById('edit-eduStart').value.trim(),
      endDate: document.getElementById('edit-eduEnd').value.trim(),
      gpa: document.getElementById('edit-eduGpa').value.trim()
    };
    if (!item.institution) { showToast('Institution is required', true); return; }
    item.id = Date.now();
    item.activities = [];
    resumeData.education.push(item);
    saveResume();
    renderEducation();
    document.getElementById('edit-eduInstitution').value = '';
    document.getElementById('edit-eduDegree').value = '';
    document.getElementById('edit-eduStart').value = '';
    document.getElementById('edit-eduEnd').value = '';
    document.getElementById('edit-eduGpa').value = '';
  };

  window.editEducation = function(id) {
    const e = resumeData.education.find(x => x.id === id);
    if (!e) return;
    document.getElementById('edit-eduInstitution').value = e.institution || '';
    document.getElementById('edit-eduDegree').value = e.degree || '';
    document.getElementById('edit-eduStart').value = e.startDate || '';
    document.getElementById('edit-eduEnd').value = e.endDate || '';
    document.getElementById('edit-eduGpa').value = e.gpa || '';
    resumeData.education = resumeData.education.filter(x => x.id !== id);
    saveResume();
    renderEducation();
  };

  window.deleteEducation = function(id) {
    if (!confirm('Delete this education entry?')) return;
    resumeData.education = resumeData.education.filter(e => e.id !== id);
    saveResume();
    renderEducation();
  };

  // --- TESTIMONIALS ---
  function renderTestimonials() {
    const tbody = document.getElementById('testTableBody');
    if (!tbody) return;
    const tests = portfolioData.testimonials || [];
    tbody.innerHTML = tests.map((t, i) => `
      <tr>
        <td>${t.name || ''}</td>
        <td>${t.role || ''}</td>
        <td class="admin-actions">
          <button class="btn-delete" onclick="deleteTestimonial(${i})">Delete</button>
        </td>
      </tr>
    `).join('');
  }

  window.saveTestimonial = function() {
    const text = document.getElementById('edit-testText').value.trim();
    const name = document.getElementById('edit-testName').value.trim();
    const role = document.getElementById('edit-testRole').value.trim();
    if (!name || !text) { showToast('Name and text required', true); return; }
    portfolioData.testimonials.push({ name, role, text, avatar: '' });
    savePortfolio();
    renderTestimonials();
    document.getElementById('edit-testName').value = '';
    document.getElementById('edit-testRole').value = '';
    document.getElementById('edit-testText').value = '';
  };

  window.deleteTestimonial = function(index) {
    if (!confirm('Delete this testimonial?')) return;
    portfolioData.testimonials.splice(index, 1);
    savePortfolio();
    renderTestimonials();
  };

  // --- INIT ---
  async function init() {
    checkAuth();

    if (document.getElementById('loginForm')) {
      initLogin();
      return;
    }

    await loadData();
    initNav();
    loadProfile();
    renderProjects();
    renderSkills();
    renderExperience();
    renderEducation();
    renderTestimonials();
  }

  if (document.readyState !== 'loading') {
    init();
  } else {
    document.addEventListener('DOMContentLoaded', init);
  }
})();
