// ── THEME ────────────────────────────────────────────────────────────────────
function getTheme() {
  return localStorage.getItem('lc_theme') || 'light';
}
function setTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  localStorage.setItem('lc_theme', t);
  const btn = document.getElementById('themeBtn');
  if (btn) btn.textContent = t === 'dark' ? '☀️' : '🌙';
}
function toggleTheme() {
  setTheme(getTheme() === 'dark' ? 'light' : 'dark');
}
document.addEventListener('DOMContentLoaded', () => {
  setTheme(getTheme());
  const btn = document.getElementById('themeBtn');
  if (btn) btn.addEventListener('click', toggleTheme);
});

// ── AUTH ─────────────────────────────────────────────────────────────────────
function getUsers() { return JSON.parse(localStorage.getItem('lc_users') || '[]'); }
function saveUsers(u) { localStorage.setItem('lc_users', JSON.stringify(u)); }
function getCurrentUser() { return JSON.parse(localStorage.getItem('lc_current') || 'null'); }
function setCurrentUser(u) { localStorage.setItem('lc_current', JSON.stringify(u)); }

function register(name, email, password) {
  const users = getUsers();
  if (users.find(u => u.email === email)) return { error: 'Email already registered' };
  const user = { id: Date.now(), name, email, password, createdAt: new Date().toISOString() };
  users.push(user);
  saveUsers(users);
  const { password: _, ...safe } = user;
  setCurrentUser(safe);
  return { user: safe };
}

function login(email, password) {
  const users = getUsers();
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) return { error: 'Invalid email or password' };
  const { password: _, ...safe } = user;
  setCurrentUser(safe);
  return { user: safe };
}

function logout() {
  localStorage.removeItem('lc_current');
  window.location.href = 'index.html';
}

// ── PROGRESS ─────────────────────────────────────────────────────────────────
function getProgress() { return JSON.parse(localStorage.getItem('lc_progress') || '{}'); }
function saveProgress(p) { localStorage.setItem('lc_progress', JSON.stringify(p)); }

function isLessonCompleted(lessonId) {
  const p = getProgress();
  return !!p[lessonId];
}

function markLessonComplete(lessonId, langSlug) {
  const p = getProgress();
  p[lessonId] = { completedAt: new Date().toISOString(), langSlug };
  saveProgress(p);
  checkCertificate(langSlug);
}

function getLanguageProgress(slug) {
  const lang = LANGUAGES.find(l => l.slug === slug);
  if (!lang) return { completed: 0, total: 0, percent: 0 };
  const p = getProgress();
  const completed = lang.lessons.filter(l => p[l.id]).length;
  const total = lang.lessons.length;
  return { completed, total, percent: total ? Math.round((completed / total) * 100) : 0 };
}

// ── CERTIFICATES ─────────────────────────────────────────────────────────────
function getCertificates() { return JSON.parse(localStorage.getItem('lc_certs') || '[]'); }
function saveCertificates(c) { localStorage.setItem('lc_certs', JSON.stringify(c)); }

function checkCertificate(slug) {
  const prog = getLanguageProgress(slug);
  if (prog.percent === 100) {
    const certs = getCertificates();
    if (!certs.find(c => c.slug === slug)) {
      const lang = LANGUAGES.find(l => l.slug === slug);
      certs.push({ slug, name: lang.name, icon: lang.icon, issuedAt: new Date().toISOString() });
      saveCertificates(certs);
      showToast(`🎉 Certificate earned for ${lang.name}!`, 'success');
    }
  }
}

// ── NAVBAR ───────────────────────────────────────────────────────────────────
function renderNavbar(activePage) {
  const user = getCurrentUser();
  const navHTML = `
  <nav>
    <div class="nav-inner">
      <a href="index.html" class="nav-logo" style="text-decoration:none">
        <span class="logo-icon"><img style="border-radius:10px;" src="a99afd74-eeea-4031-a439-9338cec2f228.jfif" alt="LearnCode"></span> LearnCode
      </a>
      <button class="hamburger" id="hamburger">☰</button>
      <div class="nav-links" id="navLinks">
        <a href="languages.html">Languages</a>
        <a href="contact.html">Contact</a>
        ${user ? `<a href="dashboard.html">Dashboard</a><a href="certificates.html">Certificates</a>` : ''}
      </div>
      <div class="nav-right">
        <button class="theme-btn" id="themeBtn">🌙</button>
        ${user ? `
          <div class="user-menu">
            <div class="user-avatar" id="userAvatarBtn">${user.name[0].toUpperCase()}</div>
            <div class="dropdown" id="userDropdown">
              <div style="padding:10px 16px;font-weight:600;font-size:.88rem;color:var(--text3)">${user.name}</div>
              <hr>
              <a href="dashboard.html">📊 Dashboard</a>
              <a href="certificates.html">🏆 Certificates</a>
              <hr>
              <button onclick="logout()">🚪 Log Out</button>
            </div>
          </div>
        ` : `
          <a href="login.html" class="btn btn-outline btn-sm">Log in</a>
          <a href="register.html" class="btn btn-primary btn-sm">Sign up</a>
        `}
      </div>
    </div>
  </nav>`;
  document.getElementById('navbar').innerHTML = navHTML;
  setTheme(getTheme());

  // Hamburger menu
  const ham = document.getElementById('hamburger');
  const links = document.getElementById('navLinks');
  if (ham && links) ham.addEventListener('click', () => links.classList.toggle('open'));

  // User dropdown
  const avatarBtn = document.getElementById('userAvatarBtn');
  const dropdown = document.getElementById('userDropdown');
  if (avatarBtn && dropdown) {
    avatarBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      dropdown.classList.toggle('open');
    });
    document.addEventListener('click', () => dropdown.classList.remove('open'));
  }
}

// ── FOOTER ────────────────────────────────────────────────────────────────────
function renderFooter() {
  document.getElementById('footer').innerHTML = `
  <footer>
    <div class="footer-inner">
      <div class="footer-grid">
        <div class="footer-brand">
          <div class="nav-logo"><span class="logo-icon">&lt;/&gt;</span> LearnCode</div>
          <p>Master programming with structured lessons, real code examples, and progress tracking.</p>
        </div>
        <div class="footer-col">
          <h4>Languages</h4>
          ${LANGUAGES.slice(0,5).map(l => `<a href="language.html?lang=${l.slug}">${l.icon} ${l.name}</a>`).join('')}
        </div>
        <div class="footer-col">
          <h4>Links</h4>
          <a href="index.html">Home</a>
          <a href="languages.html">All Languages</a>
          <a href="contact.html">Contact</a>
          <a href="dashboard.html">Dashboard</a>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} LearnCode. All rights reserved.</span>
        <span>Your Personal Programming Learning Platform</span>
      </div>
    </div>
  </footer>`;
}

// ── TOAST ─────────────────────────────────────────────────────────────────────
function showToast(msg, type = '') {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.className = 'toast ' + type;
  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => toast.classList.remove('show'), 3200);
}

// ── COPY CODE ─────────────────────────────────────────────────────────────────
function copyCode(btn) {
  const pre = btn.closest('.code-block').querySelector('pre code');
  navigator.clipboard.writeText(pre.textContent).then(() => {
    btn.textContent = '✅ Copied!';
    setTimeout(() => btn.textContent = '📋 Copy', 2000);
  });
}

// ── HIGHLIGHT ─────────────────────────────────────────────────────────────────
function highlightAll() {
  if (typeof hljs !== 'undefined') hljs.highlightAll();
}
