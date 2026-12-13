/*
 * CareConnect, browser demo.
 *
 * The real project is PHP + MySQL (github.com/RawadOsabi/careconnect). GitHub Pages
 * cannot run PHP, so this file plays the server's part in the browser:
 *   - the four MySQL tables live in localStorage, seeded from data/database.sql
 *   - the PHP session lives in sessionStorage (it ends when the tab closes, like a session cookie)
 *   - each page renders what its .php file rendered, with the same checks and messages
 */
(function () {
  'use strict';

  const APP_NAME = 'CareConnect';
  const DB_KEY = 'careconnect-demo-db-v1';
  const SESSION_KEY = 'careconnect-demo-session';
  const FLASH_KEY = 'careconnect-demo-flash';
  const STATUSES = ['Scheduled', 'Completed', 'Cancelled'];

  /* ---------- "database" ---------- */

  // Move the sample dates so the demo always has upcoming visits: the sample data
  // starts on 2025-11-21, so day one of the sample becomes tomorrow.
  function shiftDate(iso, days) {
    const d = new Date(iso + 'T00:00:00');
    d.setDate(d.getDate() + days);
    return localISODate(d);
  }

  function localISODate(d) {
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }

  function freshDB() {
    const seed = JSON.parse(JSON.stringify(window.CC_SEED));
    const first = new Date('2025-11-21T00:00:00');
    const tomorrow = new Date();
    tomorrow.setHours(0, 0, 0, 0);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const offset = Math.round((tomorrow - first) / 86400000);
    seed.appointments.forEach((a) => { a.appointment_date = shiftDate(a.appointment_date, offset); });
    seed.nextAppointmentId = seed.appointments.length + 1;
    return seed;
  }

  function loadDB() {
    try {
      const saved = JSON.parse(localStorage.getItem(DB_KEY));
      if (saved && saved.appointments) return saved;
    } catch (e) { /* fall through to a fresh copy */ }
    const db = freshDB();
    saveDB(db);
    return db;
  }

  function saveDB(db) {
    try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch (e) { /* private mode: keep it in memory */ }
  }

  const db = loadDB();
  const byId = (list, id) => list.find((x) => x.id === id);
  const byName = (a, b) => a.name.localeCompare(b.name);

  function joined(a) {
    const s = byId(db.services, a.service_id);
    const st = byId(db.staff, a.staff_id);
    return Object.assign({}, a, { service_name: s ? s.name : '', staff_name: st ? st.name : '' });
  }

  /* ---------- session, flash and helpers (includes/auth.php, includes/utils.php) ---------- */

  function currentUser() {
    try { return JSON.parse(sessionStorage.getItem(SESSION_KEY)); } catch (e) { return null; }
  }
  const isLoggedIn = () => !!currentUser();
  const isAdmin = () => isLoggedIn() && currentUser().role === 'admin';

  function sanitize(value) {
    return String(value == null ? '' : value).trim()
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  }

  function redirectWithMessage(location, message, type) {
    sessionStorage.setItem(FLASH_KEY, JSON.stringify({ message: message, type: type || 'success' }));
    window.location.href = location;
  }

  function getFlash() {
    const raw = sessionStorage.getItem(FLASH_KEY);
    sessionStorage.removeItem(FLASH_KEY);
    try { return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }

  async function sha256(text) {
    const bytes = new TextEncoder().encode(text);
    const hash = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  /* ---------- shared header and footer (includes/header.php, includes/footer.php) ---------- */

  function renderChrome(activePage) {
    const li = (page, href, label) =>
      `<li class="${activePage === page ? 'active' : ''}"><a href="${href}">${label}</a></li>`;
    const auth = isLoggedIn()
      ? '<li><a href="#" id="logoutLink">Logout</a></li>'
      : li('login', 'login.html', 'Login');

    document.getElementById('cc-header').outerHTML = `
      <div class="demo-bar" role="note">
        <span><strong>Demo version.</strong> It runs in your browser, so bookings are saved only on this device.
          Staff login: <code>admin</code> / <code>CareConnect@Demo1</code></span>
        <span class="demo-bar-actions">
          <button type="button" id="resetDemo">Reset demo data</button>
          <a href="../project.html?p=careconnect">Back to portfolio</a>
        </span>
      </div>
      <header class="site-header">
        <div class="logo">
          <a href="index.html">
            <img src="assets/img/effat-logo.png" alt="Effat University Logo" class="logo-img">
            <span class="logo-text">${APP_NAME}</span>
          </a>
        </div>
        <nav class="site-nav">
          <button class="nav-toggle" aria-label="Toggle navigation"><span></span><span></span><span></span></button>
          <ul>
            ${li('home', 'index.html', 'Home')}
            ${li('services', 'services.html', 'Services')}
            ${li('book', 'book.html', 'Book')}
            ${li('dashboard', 'dashboard.html', 'Dashboard')}
            ${auth}
          </ul>
        </nav>
      </header>
      <div id="cc-flash"></div>`;

    const flash = getFlash();
    if (flash) showFlash(flash.message, flash.type);

    document.getElementById('cc-footer').outerHTML = `
      <footer class="site-footer">
        <div><strong>${APP_NAME}</strong> · Smart scheduling for modern clinics.</div>
        <div class="footer-meta">
          <span><i class="fa-solid fa-phone"></i> (555) 012-3456</span>
          <span><i class="fa-solid fa-envelope"></i> care@careconnect.com</span>
        </div>
        <small>&copy; ${new Date().getFullYear()} ${APP_NAME}. All rights reserved.</small>
      </footer>`;

    const logout = document.getElementById('logoutLink');
    if (logout) {
      logout.addEventListener('click', (e) => {
        e.preventDefault();
        sessionStorage.removeItem(SESSION_KEY);
        redirectWithMessage('index.html', 'You have been logged out.');
      });
    }

    document.getElementById('resetDemo').addEventListener('click', () => {
      if (!confirm('Reset the demo? Your bookings and changes on this device will be removed.')) return;
      localStorage.removeItem(DB_KEY);
      redirectWithMessage(location.pathname.split('/').pop() || 'index.html', 'Demo data has been reset.');
    });
  }

  function showFlash(message, type, asHTML) {
    const box = document.getElementById('cc-flash');
    box.innerHTML = `<div class="flash ${sanitize(type)}">${asHTML ? message : sanitize(message)}</div>`;
  }

  function setMain(html) {
    document.getElementById('cc-main').innerHTML = html;
  }

  function statusBadge(status) {
    return `<span class="status-badge status-${sanitize(status.toLowerCase())}">${sanitize(status)}</span>`;
  }

  /* ---------- pages ---------- */

  const pages = {};

  // index.php
  pages.home = function () {
    document.title = APP_NAME + ' | Modern Appointment Booking';
    const today = localISODate(new Date());
    const upcoming = db.appointments
      .filter((a) => a.appointment_date >= today)
      .sort((a, b) => (a.appointment_date + a.appointment_time).localeCompare(b.appointment_date + b.appointment_time))
      .slice(0, 5)
      .map(joined);
    const featured = db.services.slice(0, 3);

    setMain(`
      <section class="hero">
        <div>
          <p class="eyebrow">Smart Schedule</p>
          <h1>Book, manage, and track your care in minutes.</h1>
          <p>CareConnect keeps your clinic’s calendar organized while giving patients a seamless way to reserve time with your specialists.</p>
          <div class="hero-actions">
            <a href="book.html" class="btn btn-primary"><i class="fa-solid fa-calendar-plus"></i> Book Appointment</a>
            <a href="services.html" class="btn btn-secondary"><i class="fa-solid fa-stethoscope"></i> Explore Services</a>
          </div>
        </div>
        <div class="card">
          <h3>Why CareConnect?</h3>
          <ul>
            <li>Integrated reminders to reduce no-shows.</li>
            <li>Role-based dashboard for staff and admins.</li>
            <li>Responsive pages for any device.</li>
          </ul>
        </div>
      </section>

      <section>
        <h2 class="section-heading">Featured Services</h2>
        <div class="cards-grid">
          ${featured.map((s) => `
            <article class="card service-card" data-service-id="${s.id}">
              <h3>${sanitize(s.name)}</h3>
              <p>${sanitize(s.description)}</p>
              <p><strong>Duration:</strong> ${s.duration_minutes} mins</p>
            </article>`).join('')}
        </div>
      </section>

      <section>
        <div class="section-heading">Upcoming Appointments</div>
        ${upcoming.length ? `
          <table class="data-table">
            <thead><tr><th>Client</th><th>Service</th><th>Staff</th><th>Date</th><th>Time</th><th>Status</th></tr></thead>
            <tbody>
              ${upcoming.map((a) => `
                <tr>
                  <td>${sanitize(a.client_name)}</td>
                  <td>${sanitize(a.service_name)}</td>
                  <td>${sanitize(a.staff_name)}</td>
                  <td>${sanitize(a.appointment_date)}</td>
                  <td>${sanitize(a.appointment_time).slice(0, 5)}</td>
                  <td>${statusBadge(a.status)}</td>
                </tr>`).join('')}
            </tbody>
          </table>` : '<p>No appointments scheduled yet.</p>'}
      </section>`);
  };

  // services.php
  pages.services = function () {
    document.title = 'Services | ' + APP_NAME;
    const photos = { 1: 'assets/img/dr 2.jpg', 2: 'assets/img/dr 1.jpeg', 3: 'assets/img/dr 3.avif' };
    setMain(`
      <section>
        <h1 class="section-heading">Our Care Programs</h1>
        <p>Every service is tailored to give patients focused, uninterrupted time with the right specialist.</p>
      </section>

      <section class="cards-grid">
        ${db.services.slice().sort(byName).map((s) => `
          <article class="card service-card" data-service-id="${s.id}">
            <header>
              <h3>${sanitize(s.name)}</h3>
              <p>${sanitize(s.description)}</p>
            </header>
            <p><strong>Duration:</strong> ${s.duration_minutes} minutes</p>
            <p><strong>Rate:</strong> $${Number(s.price).toFixed(2)}</p>
            <a class="btn btn-secondary" href="book.html?service=${s.id}">Reserve</a>
          </article>`).join('')}
      </section>

      <section>
        <h2 class="section-heading">Meet the Specialists</h2>
        <div class="cards-grid">
          ${db.staff.slice().sort(byName).map((m) => `
            <article class="card staff-card">
              ${photos[m.id] ? `
                <div class="staff-photo ${m.id === 3 ? 'sofia-photo' : ''}">
                  <img src="${encodeURI(photos[m.id])}" alt="${sanitize(m.name)}" class="profile-picture">
                </div>` : ''}
              <h3>${sanitize(m.name)}</h3>
              <p><strong>${sanitize(m.specialty)}</strong></p>
              <p>${sanitize(m.bio)}</p>
            </article>`).join('')}
        </div>
      </section>`);
  };

  // book.php
  pages.book = function () {
    document.title = 'Book Appointment | ' + APP_NAME;
    const selected = parseInt(new URLSearchParams(location.search).get('service') || '0', 10);
    const services = db.services.slice().sort(byName);
    const staff = db.staff.slice().sort(byName);

    setMain(`
      <section>
        <h1 class="section-heading">Reserve Your Visit</h1>
        <p>Complete the form below and a confirmation email will arrive shortly. All fields are required unless noted.</p>
      </section>

      <div id="formErrors"></div>

      <form id="bookingForm" method="POST" novalidate>
        <div class="form-row">
          <div>
            <label for="client_name">Full Name</label>
            <input type="text" id="client_name" name="client_name" required>
          </div>
          <div>
            <label for="client_email">Email</label>
            <input type="email" id="client_email" name="client_email" required>
          </div>
        </div>
        <div class="form-row">
          <div>
            <label for="client_phone">Phone</label>
            <input type="tel" id="client_phone" name="client_phone" required>
          </div>
          <div>
            <label for="serviceSelect">Service</label>
            <select id="serviceSelect" name="service_id" required>
              <option value="">Choose a service</option>
              ${services.map((s) => `<option value="${s.id}" ${s.id === selected ? 'selected' : ''}>${sanitize(s.name)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-row">
          <div>
            <label for="staff_id">Preferred Staff</label>
            <select id="staff_id" name="staff_id" required>
              <option value="">Choose professional</option>
              ${staff.map((m) => `<option value="${m.id}">${sanitize(m.name)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label for="appointment_date">Date</label>
            <input type="date" id="appointment_date" name="appointment_date" required>
          </div>
          <div>
            <label for="appointment_time">Time</label>
            <input type="time" id="appointment_time" name="appointment_time" required>
          </div>
        </div>
        <div>
          <label for="notes">Notes (optional)</label>
          <textarea id="notes" name="notes"></textarea>
        </div>
        <div class="submit-button-container">
          <button type="submit" class="btn btn-primary"><i class="fa-solid fa-paper-plane"></i> Submit Request</button>
        </div>
      </form>`);

    // Runs after main.js's own check (registered on load, after DOMContentLoaded), and does
    // what book.php did on the server: validate again, then insert and redirect.
    window.addEventListener('load', () => {
      const form = document.getElementById('bookingForm');
      form.addEventListener('submit', (event) => {
        if (event.defaultPrevented) return; // main.js already showed its message
        event.preventDefault();
        const f = form.elements;
        const clientName = f.client_name.value.trim();
        const clientEmail = f.client_email.value.trim();
        const clientPhone = f.client_phone.value.trim();
        const serviceId = parseInt(f.service_id.value || '0', 10);
        const staffId = parseInt(f.staff_id.value || '0', 10);
        const date = f.appointment_date.value;
        const time = f.appointment_time.value;
        const notes = f.notes.value.trim();

        const errors = [];
        if (clientName.length < 3) errors.push('Full name must be at least 3 characters.');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail)) errors.push('Email address is invalid.');
        if (clientPhone.length < 7) errors.push('Phone number is required.');
        if (!serviceId) errors.push('Please select a service.');
        if (!staffId) errors.push('Please select a staff member.');
        if (!date) errors.push('Please pick a date.');
        if (!time) errors.push('Please pick a time.');

        if (errors.length) {
          document.getElementById('formErrors').innerHTML =
            `<div class="flash error">${errors.map(sanitize).join('<br>')}</div>`;
          return;
        }

        db.appointments.push({
          id: db.nextAppointmentId++,
          client_name: clientName,
          client_email: clientEmail,
          client_phone: clientPhone,
          service_id: serviceId,
          staff_id: staffId,
          appointment_date: date,
          appointment_time: time.length === 5 ? time + ':00' : time,
          status: 'Scheduled',
          notes: notes || null,
          created_by: null,
        });
        saveDB(db);
        redirectWithMessage('book.html', 'Appointment booked successfully!');
      });
    });
  };

  // login.php
  pages.login = function () {
    if (isLoggedIn()) { location.replace('dashboard.html'); return; }
    document.title = 'Login | ' + APP_NAME;
    setMain(`
      <section>
        <h1 class="section-heading">Staff Login</h1>
        <p>Admins can approve, update, and delete appointments using the dashboard.</p>
      </section>

      <div id="formErrors"></div>

      <form method="POST" id="loginForm">
        <div>
          <label for="username">Username</label>
          <input type="text" id="username" name="username" required autocomplete="username">
        </div>
        <div>
          <label for="password">Password</label>
          <input type="password" id="password" name="password" required autocomplete="current-password">
        </div>
        <div class="submit-button-container">
          <button type="submit" class="btn btn-primary">Login</button>
        </div>
      </form>`);

    document.getElementById('loginForm').addEventListener('submit', async (event) => {
      event.preventDefault();
      const username = event.target.username.value.trim();
      const password = event.target.password.value;
      const fail = (msg) => { document.getElementById('formErrors').innerHTML = `<div class="flash error">${sanitize(msg)}</div>`; };
      if (!username || !password) return fail('Username and password are required.');
      const user = db.users.find((u) => u.username === username);
      if (user && user.password_sha256 === await sha256(password)) {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify({ id: user.id, name: user.full_name, role: user.role }));
        redirectWithMessage('dashboard.html', 'Welcome back, ' + user.full_name + '!');
      } else {
        fail('Invalid credentials.');
      }
    });
  };

  // dashboard.php
  pages.dashboard = function () {
    if (!isLoggedIn()) { location.replace('login.html'); return; }
    document.title = 'Dashboard | ' + APP_NAME;
    const rows = db.appointments.map(joined)
      .sort((a, b) => (b.appointment_date + b.appointment_time).localeCompare(a.appointment_date + a.appointment_time));
    const admin = isAdmin();

    setMain(`
      <section class="filters">
        <div>
          <h1 class="section-heading">Team Dashboard</h1>
          <p>Update appointment statuses, review bookings, and keep the calendar clean.</p>
        </div>
        <label>
          Filter by staff
          <select id="staffFilter">
            <option value="">All</option>
            ${db.staff.slice().sort(byName).map((m) => `<option value="${m.id}">${sanitize(m.name)}</option>`).join('')}
          </select>
        </label>
      </section>

      <table class="data-table">
        <thead><tr><th>Client</th><th>Service</th><th>Staff</th><th>Date</th><th>Time</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          ${rows.map((a) => `
            <tr data-staff="${a.staff_id}">
              <td>
                <strong>${sanitize(a.client_name)}</strong><br>
                <a href="mailto:${sanitize(a.client_email)}">${sanitize(a.client_email)}</a><br>
                <small>${sanitize(a.client_phone)}</small>
              </td>
              <td>${sanitize(a.service_name)}</td>
              <td>${sanitize(a.staff_name)}</td>
              <td>${sanitize(a.appointment_date)}</td>
              <td>${sanitize(a.appointment_time).slice(0, 5)}</td>
              <td>
                <form class="inline-form" data-action="update" data-id="${a.id}">
                  <select name="status" aria-label="Status for ${sanitize(a.client_name)}">
                    ${STATUSES.map((s) => `<option value="${s}" ${s === a.status ? 'selected' : ''}>${s}</option>`).join('')}
                  </select>
                  <button type="submit" class="btn btn-secondary btn-small">Update</button>
                </form>
              </td>
              <td>
                ${admin ? `
                  <form data-action="delete" data-id="${a.id}">
                    <button type="submit" class="btn btn-primary" style="background: var(--danger);">Delete</button>
                  </form>` : '<small>Only admins can delete.</small>'}
              </td>
            </tr>`).join('')}
        </tbody>
      </table>`);

    document.querySelectorAll('form[data-action]').forEach((form) => {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const id = parseInt(form.dataset.id, 10);
        const appt = byId(db.appointments, id);
        if (!appt) return redirectWithMessage('dashboard.html', 'Unable to update status.', 'error');

        if (form.dataset.action === 'update') {
          const status = form.elements.status.value;
          if (!STATUSES.includes(status)) return;
          appt.status = status;
          saveDB(db);
          redirectWithMessage('dashboard.html', 'Status updated.');
        } else {
          if (!isAdmin()) return showFlash('You do not have permission to do that.', 'error');
          if (!confirm('Delete this appointment?')) return;
          db.appointments = db.appointments.filter((a) => a.id !== id);
          saveDB(db);
          redirectWithMessage('dashboard.html', 'Appointment removed.');
        }
      });
    });
  };

  /* ---------- boot ---------- */

  const page = document.body.dataset.page;
  renderChrome(page);
  if (pages[page]) pages[page]();
})();
