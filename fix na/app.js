// =============================================================================
// SINTALAAN — PUP Student-Faculty Consultation & Appointment Scheduling System
// Production Frontend Application (Zero Mock Data, Full Backend API Wiring)
// =============================================================================

const API_CONFIG = {
  baseUrl: window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:3000/api'
    : '/api'
};

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB
const ALLOWED_UPLOAD_EXTENSIONS = ['pdf', 'doc', 'docx', 'png', 'jpg', 'jpeg'];

const SINTALAAN_FAQS = [
  {
    topic: 'group',
    q: 'How do I book multiple time windows or a group thesis consultation?',
    a: 'In Step 2 of Book Consultation, click multiple green Available time slots across any dates. In Step 3, click + Add Member to add as many group or thesis team members as needed (even more than 5), and use ✕ to remove extra rows while keeping Member #1 as the lead student.'
  },
  {
    topic: 'accounts',
    q: 'Can I sign in or register using Gmail or Yahoo accounts?',
    a: 'Yes. Sintalaan supports standard email accounts including Gmail (@gmail.com), Yahoo (@yahoo.com), and institutional email addresses. Your portal role is verified automatically on the server upon sign-in.'
  },
  {
    topic: 'faculty',
    q: 'How do professors organize slots by day or unblock/delete slots?',
    a: 'Open Manage Availability to view your slots grouped into collapsible day sections with Open, Booked, and Blocked counters, or click Block, Unblock, or Delete directly on any slot card.'
  },
  {
    topic: 'accounts',
    q: 'Why is there no Student / Professor / Admin switcher button?',
    a: 'Your role is verified automatically on the server from your registered Sintalaan account so each user can only access their authorized Student, Faculty, or Admin workspace.'
  },
  {
    topic: 'documents',
    q: 'What file types and sizes are allowed for consultation attachments?',
    a: 'You may upload PDF, DOC, DOCX, PNG, JPG, or JPEG files up to 15 MB on both consultation bookings and pre-session chat messages.'
  },
  {
    topic: 'booking',
    q: 'How do reschedules, cancellations, and pre-session messages work?',
    a: 'From My Appointments, students can request a reschedule or cancellation with a reason, or open Consultation Chat to exchange messages and attachments directly with their assigned faculty advisor.'
  }
];

const MONTH_NAMES_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];
const MONTH_NAMES_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];
const WEEKDAY_NAMES_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const CONSULTATION_TIME_OPTIONS = [
  '07:30 AM - 08:00 AM', '08:00 AM - 08:30 AM', '08:30 AM - 09:00 AM',
  '09:00 AM - 09:30 AM', '09:30 AM - 10:00 AM', '10:00 AM - 10:30 AM',
  '10:30 AM - 11:00 AM', '11:00 AM - 11:30 AM', '11:30 AM - 12:00 PM',
  '01:00 PM - 01:30 PM', '01:30 PM - 02:00 PM', '02:00 PM - 02:30 PM',
  '02:30 PM - 03:00 PM', '03:00 PM - 03:30 PM', '03:30 PM - 04:00 PM',
  '04:00 PM - 04:30 PM', '04:30 PM - 05:00 PM', '05:00 PM - 05:30 PM',
  '06:00 PM - 06:30 PM', '06:30 PM - 07:00 PM'
];

const CONSULTATION_TOPIC_PRESETS = [
  'Undergraduate Thesis / Capstone Advising',
  'Thesis Proposal & Adviser Conforme Signing',
  'OJT / Practicum Endorsement & MOA Verification',
  'Grade Consultation & Academic Standing Review',
  'Subject Overload / Curriculum Advising'
];

const QUICK_REPLY_TEMPLATES = [
  'Confirmed, see you with all group members.',
  'Attached our revised thesis manuscript PDF.',
  'Signed endorsement form uploaded for pickup.'
];

const DOCUMENT_TYPE_PRESETS = [
  'OJT / Practicum Endorsement Letter',
  'OJT Memorandum of Agreement (MOA) Verification',
  'Thesis / Capstone Adviser Conforme',
  'Thesis Proposal / Defense Routing Slip',
  'Subject Overload / Academic Advising Form',
  'Graduation / Departmental Clearance Sign-Off',
  'Other (Specify Custom Document)'
];

// =============================================================================
// 1. SECURITY, VALIDATION & DATE HELPERS
// =============================================================================
function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/`/g, '&#96;');
}

function toSafeExternalUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '#';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '#';
  try {
    const parsed = new URL(trimmed, window.location.origin);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
  } catch (_) {
    // Fall through to safe fallback
  }
  return '#';
}

function isValidEmail(email) {
  const normalized = String(email || '').trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized);
}

function validateUploadFile(file) {
  if (!file) return { valid: false, error: 'No file selected.' };
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  if (!ALLOWED_UPLOAD_EXTENSIONS.includes(ext)) {
    return {
      valid: false,
      error: `Unsupported file type ".${ext || 'unknown'}". Allowed formats: PDF, DOC, DOCX, PNG, JPG, JPEG.`
    };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return {
      valid: false,
      error: `File "${file.name}" exceeds the 15 MB upload limit.`
    };
  }
  const sizeKB = Math.max(1, Math.round(file.size / 1024));
  const formattedSize = sizeKB >= 1024 ? `${(sizeKB / 1024).toFixed(1)} MB` : `${sizeKB} KB`;
  return { valid: true, formattedSize };
}

function getToday() {
  return new Date();
}

function getDefaultSemesterEndDate() {
  const now = getToday();
  const yr = now.getMonth() >= 5 ? now.getFullYear() + 1 : now.getFullYear();
  const mo = now.getMonth() >= 5 ? '02-28' : '05-31';
  return `${yr}-${mo}`;
}

function formatDateKey(dateObj) {
  const wd = WEEKDAY_NAMES_SHORT[dateObj.getDay()];
  const mon = MONTH_NAMES_SHORT[dateObj.getMonth()];
  const day = String(dateObj.getDate()).padStart(2, '0');
  const yr = dateObj.getFullYear();
  return `${wd}, ${mon} ${day}, ${yr}`;
}

function parseDateKey(keyStr) {
  const cleaned = String(keyStr || '').replace(/^[A-Za-z]+,\s*/, '');
  const parsed = new Date(cleaned);
  const now = getToday();
  return isNaN(parsed.getTime()) ? new Date(now.getFullYear(), now.getMonth(), now.getDate()) : parsed;
}

function getUpcomingDateOptions(baseDate = getToday(), countDays = 45) {
  const list = [];
  const start = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  for (let i = 0; i < countDays; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    list.push(formatDateKey(d));
  }
  return list;
}

function offsetDateKey(daysFromToday) {
  const now = getToday();
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysFromToday);
  return formatDateKey(d);
}

function computeInitials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'PU';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

let SEARCH_DEBOUNCE_TIMER = null;
function scheduleDebouncedRender(delayMs = 140) {
  window.clearTimeout(SEARCH_DEBOUNCE_TIMER);
  SEARCH_DEBOUNCE_TIMER = window.setTimeout(() => {
    renderCurrentView();
  }, delayMs);
}

// =============================================================================
// 2. CENTRALIZED CLIENT STATE (STRICTLY EMPTY UNTIL POPULATED BY API)
// =============================================================================
const INITIAL_NOW = getToday();

const APP_STATE = {
  currentUser: null,
  currentRole: null,
  currentView: 'dashboard',
  sidebarCollapsed: false,
  collapsedCategories: {},
  inFlightActions: new Set(),
  bookingDraft: {
    step: 1,
    searchQuery: '',
    selectedCollege: 'ALL',
    selectedFacultyId: null,
    selectedSlotIds: [],
    calendarYear: INITIAL_NOW.getFullYear(),
    calendarMonth: INITIAL_NOW.getMonth(),
    selectedCalendarDay: offsetDateKey(1),
    mode: 'In-Person',
    topic: CONSULTATION_TOPIC_PRESETS[0],
    notes: '',
    groupCount: 1,
    groupMembers: [{ name: '', studentNo: '' }],
    attachedFile: null,
    lastBookedReceipt: null
  },
  studentAppointmentsFilter: { query: '', statusTab: 'ALL' },
  professorRequestsFilter: { query: '', statusTab: 'ALL' },
  professorAvailabilityFilter: { selectedDay: 'ALL', expandAll: true },
  chatSearch: { threadQuery: '', messageQuery: '' },
  activeChatAppointmentId: null,
  pendingChatAttachment: null,
  helpFilter: { query: '' },
  publicView: 'home',
  publicHelpQuery: '',
  professorCalendar: {
    viewType: 'month',
    year: INITIAL_NOW.getFullYear(),
    month: INITIAL_NOW.getMonth(),
    weekOffset: 0,
    selectedDayKey: offsetDateKey(1),
    filterMode: 'ALL'
  },
  // Database-populated collections ONLY
  campuses: [],
  colleges: [],
  faculty: [],
  appointments: [],
  messagesByAppointment: {},
  documents: [],
  announcements: [],
  notifications: [],
  auditLogs: []
};

function resetAppDataCollections() {
  APP_STATE.campuses = [];
  APP_STATE.colleges = [];
  APP_STATE.faculty = [];
  APP_STATE.appointments = [];
  APP_STATE.messagesByAppointment = {};
  APP_STATE.documents = [];
  APP_STATE.announcements = [];
  APP_STATE.notifications = [];
  APP_STATE.auditLogs = [];
  APP_STATE.activeChatAppointmentId = null;
  APP_STATE.pendingChatAttachment = null;
  APP_STATE.bookingDraft.selectedFacultyId = null;
  APP_STATE.bookingDraft.selectedSlotIds = [];
  APP_STATE.bookingDraft.lastBookedReceipt = null;
  APP_STATE.bookingDraft.attachedFile = null;
}

// =============================================================================
// 3. BACKEND API SERVICE LAYER
// =============================================================================
const ApiService = {
  getToken() {
    try { return localStorage.getItem('sintalaan_token'); } catch { return null; }
  },
  setToken(token) {
    try {
      if (token) localStorage.setItem('sintalaan_token', token);
      else localStorage.removeItem('sintalaan_token');
    } catch {
      // Ignore storage failures in restricted contexts
    }
  },
  async request(path, options = {}) {
    if (!API_CONFIG.baseUrl) {
      throw new Error('Backend API is not connected. Set API_CONFIG.baseUrl in app.js to your server endpoint.');
    }
    const token = this.getToken();
    const isForm = options.body instanceof FormData;
    const headers = {
      ...(isForm ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    };
    const base = API_CONFIG.baseUrl.replace(/\/+$/, '');
    const res = await window.fetch(`${base}${path}`, {
      credentials: 'include',
      ...options,
      headers
    });
    const text = await res.text();
    let data = {};
    if (text) {
      try { data = JSON.parse(text); } catch { data = {}; }
    }
    if (!res.ok) {
      throw new Error(data.message || data.error || `Request failed (${res.status})`);
    }
    return data;
  },
  async login(email, password) {
    const data = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    if (data.token) this.setToken(data.token);
    return data;
  },
  async register(payload) {
    const data = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    if (data.token) this.setToken(data.token);
    return data;
  },
  async getSession() {
    if (!API_CONFIG.baseUrl) return { user: null };
    return this.request('/auth/me', { method: 'GET' });
  },
  async loadBootstrapData() {
    const data = await this.request('/bootstrap', { method: 'GET' });
    applyServerCollections(data);
    return data;
  },
  async logout() {
    if (API_CONFIG.baseUrl) {
      await this.request('/auth/logout', { method: 'POST' }).catch(() => {});
    }
    this.setToken(null);
  }
};

function applyServerCollections(data) {
  if (!data || typeof data !== 'object') return;
  if (Array.isArray(data.campuses)) APP_STATE.campuses = data.campuses;
  if (Array.isArray(data.colleges)) APP_STATE.colleges = data.colleges;
  if (Array.isArray(data.faculty)) APP_STATE.faculty = data.faculty;
  if (Array.isArray(data.appointments)) APP_STATE.appointments = data.appointments;
  if (data.messagesByAppointment && typeof data.messagesByAppointment === 'object') {
    APP_STATE.messagesByAppointment = data.messagesByAppointment;
  }
  if (Array.isArray(data.documents)) APP_STATE.documents = data.documents;
  if (Array.isArray(data.announcements)) APP_STATE.announcements = data.announcements;
  if (Array.isArray(data.notifications)) APP_STATE.notifications = data.notifications;
  if (Array.isArray(data.auditLogs)) APP_STATE.auditLogs = data.auditLogs;
}

function upsertItem(collection, item) {
  if (!item || !item.id) return;
  const idx = collection.findIndex(entry => entry.id === item.id);
  if (idx > -1) collection[idx] = item;
  else collection.unshift(item);
}

function syncFromServerResponse(data) {
  if (!data || typeof data !== 'object') return;
  applyServerCollections(data);

  if (data.appointment) {
    upsertItem(APP_STATE.appointments, data.appointment);
  }
  if (Array.isArray(data.createdAppointments)) {
    data.createdAppointments.forEach(a => upsertItem(APP_STATE.appointments, a));
  }
  if (data.slot) {
    const targetFacId = data.slot.facultyId || (APP_STATE.currentUser && APP_STATE.currentUser.id);
    const fac = APP_STATE.faculty.find(f => f.id === targetFacId);
    if (fac) {
      if (!Array.isArray(fac.slots)) fac.slots = [];
      const idx = fac.slots.findIndex(s => s.id === data.slot.id);
      if (idx > -1) fac.slots[idx] = data.slot;
      else fac.slots.push(data.slot);
    }
  }
  if (Array.isArray(data.slots)) {
    const targetFacId = data.facultyId || (data.slots[0] && data.slots[0].facultyId) || (APP_STATE.currentUser && APP_STATE.currentUser.id);
    const fac = APP_STATE.faculty.find(f => f.id === targetFacId);
    if (fac) fac.slots = data.slots;
  }
  if (data.document) {
    upsertItem(APP_STATE.documents, data.document);
  }
  if (data.campus) {
    upsertItem(APP_STATE.campuses, data.campus);
  }
  if (data.college) {
    upsertItem(APP_STATE.colleges, data.college);
  }
  if (data.facultyMember) {
    upsertItem(APP_STATE.faculty, data.facultyMember);
  }
  if (data.announcement) {
    upsertItem(APP_STATE.announcements, data.announcement);
  }
  if (data.message && data.appointmentId) {
    if (!APP_STATE.messagesByAppointment[data.appointmentId]) {
      APP_STATE.messagesByAppointment[data.appointmentId] = [];
    }
    APP_STATE.messagesByAppointment[data.appointmentId].push(data.message);
  }
  if (Array.isArray(data.messages) && data.appointmentId) {
    APP_STATE.messagesByAppointment[data.appointmentId] = data.messages;
  }
}

async function runWithActionLock(actionKey, buttonEl, loadingText, asyncTask) {
  if (APP_STATE.inFlightActions.has(actionKey)) return;
  APP_STATE.inFlightActions.add(actionKey);
  const originalHtml = buttonEl ? buttonEl.innerHTML : null;
  if (buttonEl) {
    buttonEl.disabled = true;
    if (loadingText) buttonEl.textContent = loadingText;
  }
  try {
    return await asyncTask();
  } finally {
    APP_STATE.inFlightActions.delete(actionKey);
    if (buttonEl && document.body.contains(buttonEl)) {
      buttonEl.disabled = false;
      if (originalHtml !== null) buttonEl.innerHTML = originalHtml;
    }
  }
}

// =============================================================================
// 4. UI HELPERS (RIPPLE, BADGES, MODALS, TOASTS)
// =============================================================================
document.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn || btn.disabled) return;
  const rect = btn.getBoundingClientRect();
  if (!rect.width && !rect.height) return;
  const ripple = document.createElement('span');
  const size = Math.max(rect.width, rect.height);
  ripple.style.width = ripple.style.height = `${size}px`;
  ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
  ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
  ripple.className = 'click-ripple';
  btn.appendChild(ripple);
  setTimeout(() => ripple.remove(), 540);
});

document.addEventListener('click', (e) => {
  const pop = document.getElementById('notif-popover');
  const bell = document.getElementById('notif-bell-btn');
  if (pop && !pop.classList.contains('hidden')) {
    if (!pop.contains(e.target) && (!bell || !bell.contains(e.target))) {
      pop.classList.add('hidden');
      if (bell) bell.setAttribute('aria-expanded', 'false');
    }
  }
});

document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    const publicHelp = document.getElementById('public-help');
    const searchEl = document.getElementById('public-help-search');
    if (publicHelp && !publicHelp.classList.contains('hidden') && searchEl) {
      e.preventDefault();
      searchEl.focus();
      searchEl.select();
    }
  }
  if (e.key === 'Escape') {
    const modal = document.getElementById('modal-overlay');
    if (modal && !modal.classList.contains('hidden')) closeModal();
    const pop = document.getElementById('notif-popover');
    if (pop && !pop.classList.contains('hidden')) {
      pop.classList.add('hidden');
      const bell = document.getElementById('notif-bell-btn');
      if (bell) bell.setAttribute('aria-expanded', 'false');
    }
  }
});

function renderWinCtaButton({ defaultLabel, winLabel, onclick = '', type = 'button', extraClasses = '', id = '', disabled = false }) {
  return `
    <button type="${type}" ${id ? `id="${escapeHtml(id)}"` : ''} ${onclick ? `onclick="${onclick}"` : ''} ${disabled ? 'disabled' : ''} class="cta-win-btn ${extraClasses}">
      <span class="cta-win-track">
        <span class="cta-win-default">${defaultLabel}</span>
        <span class="cta-win-hover">${winLabel}</span>
      </span>
    </button>
  `;
}

function buildTimeSelectOptions(selectedValue = '02:00 PM - 02:30 PM') {
  const list = CONSULTATION_TIME_OPTIONS.includes(selectedValue)
    ? CONSULTATION_TIME_OPTIONS
    : [selectedValue, ...CONSULTATION_TIME_OPTIONS];
  return list.map(t => `<option value="${escapeHtml(t)}" ${t === selectedValue ? 'selected' : ''}>${escapeHtml(t)}</option>`).join('');
}

function buildMultiTimeChecklist(prefix, preselected = ['02:00 PM - 02:30 PM']) {
  const safePrefix = escapeHtml(prefix);
  return `
    <div class="hierarchy-tight-8">
      <div class="flex-row-between">
        <span class="caption-text font-semibold text-muted">Select one or multiple 30-minute time windows:</span>
        <div class="flex-row-start">
          <button type="button" onclick="applyTimePreset('${safePrefix}', 'morning')" class="btn btn-sm btn-outline">Morning (8–11 AM)</button>
          <button type="button" onclick="applyTimePreset('${safePrefix}', 'afternoon')" class="btn btn-sm btn-outline">Afternoon (1–4 PM)</button>
          <button type="button" onclick="applyTimePreset('${safePrefix}', 'all')" class="btn btn-sm btn-outline">Select All</button>
          <button type="button" onclick="applyTimePreset('${safePrefix}', 'clear')" class="btn btn-sm btn-outline-danger">Clear</button>
        </div>
      </div>
      <div id="${safePrefix}-time-grid" class="time-checklist-grid">
        ${CONSULTATION_TIME_OPTIONS.map(t => {
          const checked = preselected.includes(t);
          return `
            <label class="time-check-card ${checked ? 'is-checked' : ''}">
              <input type="checkbox" name="${safePrefix}-times" value="${escapeHtml(t)}" ${checked ? 'checked' : ''} onchange="syncTimeCheckboxCard(this)" />
              <span class="truncate">${escapeHtml(t)}</span>
            </label>
          `;
        }).join('')}
      </div>
      <p id="${safePrefix}-time-count" class="caption-text font-bold text-crimson">${preselected.length} time window(s) selected</p>
    </div>
  `;
}

function syncTimeCheckboxCard(checkbox) {
  const label = checkbox.closest('label');
  if (label) {
    label.className = checkbox.checked ? 'time-check-card is-checked' : 'time-check-card';
  }
  const prefix = checkbox.name.replace(/-times$/, '');
  const checked = document.querySelectorAll(`input[name="${prefix}-times"]:checked`);
  const counter = document.getElementById(`${prefix}-time-count`);
  if (counter) counter.textContent = `${checked.length} time window(s) selected`;
}

function applyTimePreset(prefix, preset) {
  const morningSet = ['08:00 AM - 08:30 AM', '08:30 AM - 09:00 AM', '09:00 AM - 09:30 AM', '09:30 AM - 10:00 AM', '10:00 AM - 10:30 AM', '10:30 AM - 11:00 AM'];
  const afternoonSet = ['01:00 PM - 01:30 PM', '01:30 PM - 02:00 PM', '02:00 PM - 02:30 PM', '02:30 PM - 03:00 PM', '03:00 PM - 03:30 PM', '03:30 PM - 04:00 PM'];
  document.querySelectorAll(`input[name="${prefix}-times"]`).forEach(cb => {
    const val = cb.value;
    if (preset === 'clear') cb.checked = false;
    else if (preset === 'all') cb.checked = true;
    else if (preset === 'morning') cb.checked = morningSet.includes(val);
    else if (preset === 'afternoon') cb.checked = afternoonSet.includes(val);
    syncTimeCheckboxCard(cb);
  });
}

function getSelectedTimesFromChecklist(prefix) {
  return Array.from(document.querySelectorAll(`input[name="${prefix}-times"]:checked`)).map(cb => cb.value);
}

function renderStatusBadge(status) {
  const raw = String(status || 'Unknown');
  const map = {
    'Confirmed': { cls: 'status-emerald', icon: '✓' },
    'Completed': { cls: 'status-emerald-strong', icon: '★' },
    'Available': { cls: 'status-emerald', icon: '✓' },
    'Released': { cls: 'status-emerald', icon: '✓' },
    'Pending': { cls: 'status-amber', icon: '🕒' },
    'Student Reschedule Requested': { cls: 'status-amber', icon: '↻' },
    'Cancellation Requested': { cls: 'status-amber', icon: '✕' },
    'Under Faculty Review': { cls: 'status-amber', icon: '🕒' },
    'Reschedule Proposed': { cls: 'status-blue', icon: '↻' },
    'Ready for Pickup': { cls: 'status-blue', icon: '🔔' },
    'Cancelled': { cls: 'status-red', icon: '✕' },
    'Declined': { cls: 'status-red', icon: '✕' },
    'No-Show': { cls: 'status-red', icon: '⚠' },
    'Occupied': { cls: 'status-red', icon: '🔒' },
    'Blocked': { cls: 'status-slate', icon: '⛔' }
  };
  const cfg = map[raw] || { cls: 'status-neutral', icon: '•' };
  return `<span class="status-pill ${cfg.cls}"><span>${cfg.icon}</span><span>${escapeHtml(raw)}</span></span>`;
}

function renderModeBadge(mode) {
  const raw = String(mode || 'In-Person');
  const isOnline = raw.toLowerCase().includes('online');
  return isOnline
    ? `<span class="mode-pill mode-online">💻 ${escapeHtml(raw)}</span>`
    : `<span class="mode-pill mode-inperson">🏫 ${escapeHtml(raw)}</span>`;
}

function openModal(html) {
  const overlay = document.getElementById('modal-overlay');
  document.getElementById('modal-container').innerHTML = html;
  overlay.classList.remove('hidden');
}

function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
  document.getElementById('modal-container').innerHTML = '';
}

document.getElementById('modal-overlay').addEventListener('click', (e) => {
  if (e.target.id === 'modal-overlay') closeModal();
});

function showToast(title, message, variant = 'success') {
  const container = document.getElementById('toast-container');
  const clsMap = {
    success: 'toast-success',
    info: 'toast-info',
    warning: 'toast-warning',
    danger: 'toast-danger'
  };
  const icons = { success: '✓', info: 'ℹ', warning: '⚠', danger: '✕' };
  const toast = document.createElement('div');
  toast.className = `toast-card view-animate-in ${clsMap[variant] || 'toast-info'}`;
  toast.innerHTML = `
    <span class="font-bold text-sm text-maroon shrink-0">${icons[variant] || '•'}</span>
    <div class="min-w-0 flex-1">
      <p class="text-xs font-extrabold text-maroon">${escapeHtml(title)}</p>
      <p class="caption-text text-muted">${escapeHtml(message)}</p>
    </div>
  `;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(6px)';
    setTimeout(() => toast.remove(), 220);
  }, 4000);
}

function buildDynamicMonthCells(year, monthIndex) {
  const today = getToday();
  const firstDay = new Date(year, monthIndex, 1);
  const firstWeekday = firstDay.getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells = [];

  for (let i = 0; i < firstWeekday; i++) cells.push({ empty: true });
  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(year, monthIndex, d);
    cells.push({
      empty: false,
      dayNum: d,
      weekday: WEEKDAY_NAMES_SHORT[dt.getDay()],
      key: formatDateKey(dt),
      isToday: year === today.getFullYear() && monthIndex === today.getMonth() && d === today.getDate()
    });
  }
  while (cells.length % 7 !== 0) cells.push({ empty: true });
  return { title: `${MONTH_NAMES_FULL[monthIndex]} ${year}`, cells };
}

// =============================================================================
// 5. ROLE-LOCKED NAVIGATION & SHELL CHROME
// =============================================================================
const ROLE_NAV_CATEGORIES = {
  student: [
    {
      id: 'cat-command',
      title: 'Command & Schedule',
      icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
      items: [
        { id: 'dashboard', label: 'Base of Operations', icon: 'M4 5a1 1 0 011-1h4a1 1 0 011 1v5a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm10 0a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zm10-3a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1h-4a1 1 0 01-1-1v-7z' },
        { id: 'book', label: 'Book Consultation', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
        { id: 'appointments', label: 'My Appointments', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4' }
      ]
    },
    {
      id: 'cat-advising',
      title: 'Advising & Records',
      icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
      items: [
        { id: 'messages', label: 'Consultation Chat', icon: 'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z' },
        { id: 'documents', label: 'Document Requests', icon: 'M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z' }
      ]
    }
  ],
  professor: [
    {
      id: 'cat-prof-desk',
      title: 'Faculty Desk & Calendar',
      icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
      items: [
        { id: 'dashboard', label: 'Base of Operations', icon: 'M4 5a1 1 0 011-1h4a1 1 0 011 1v5a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm10 0a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zm10-3a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1h-4a1 1 0 01-1-1v-7z' },
        { id: 'calendar', label: 'Consultation Calendar', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
        { id: 'availability', label: 'Manage Availability', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' }
      ]
    },
    {
      id: 'cat-prof-queue',
      title: 'Student Queue & Sign-Off',
      icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4',
      items: [
        { id: 'requests', label: 'Consultation Requests', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4' },
        { id: 'messages', label: 'Student Messages', icon: 'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z' },
        { id: 'documents', label: 'Endorsements & Clearances', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' }
      ]
    }
  ],
  admin: [
    {
      id: 'cat-admin-telemetry',
      title: 'Executive Oversight',
      icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
      items: [
        { id: 'dashboard', label: 'Executive Analytics', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
        { id: 'all-appointments', label: 'Master Schedule Log', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' }
      ]
    },
    {
      id: 'cat-admin-governance',
      title: 'Campus Governance',
      icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z',
      items: [
        { id: 'faculty-roster', label: 'Campuses & Colleges', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z' },
        { id: 'announcements', label: 'Campus Advisories', icon: 'M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z' }
      ]
    }
  ]
};

const INSTITUTIONAL_NAV_CATEGORY = {
  id: 'cat-support',
  title: 'Campus & Support',
  icon: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  items: [
    { id: 'about', label: 'About Sintalaan', icon: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
    { id: 'help', label: 'Help Center & FAQs', icon: 'M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z' }
  ]
};

const PRIMARY_NAV_ITEMS = {
  student: [
    { id: 'appointments', label: 'Consultations' },
    { id: 'messages', label: 'Messages' },
    { id: 'documents', label: 'Documents' },
    { id: 'help', label: 'Help center' }
  ],
  professor: [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'availability', label: 'Availability' },
    { id: 'messages', label: 'Messages' },
    { id: 'help', label: 'Help' }
  ],
  admin: [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'all-appointments', label: 'Schedules' },
    { id: 'faculty-roster', label: 'Faculty' },
    { id: 'announcements', label: 'Advisories' },
    { id: 'help', label: 'Help' }
  ]
};

const ALLOWED_VIEWS_BY_ROLE = {
  student: new Set(['dashboard', 'book', 'appointments', 'messages', 'documents', 'about', 'help']),
  professor: new Set(['dashboard', 'calendar', 'availability', 'requests', 'messages', 'documents', 'about', 'help']),
  admin: new Set(['dashboard', 'all-appointments', 'faculty-roster', 'announcements', 'about', 'help'])
};

function toggleDesktopRail() {
  APP_STATE.sidebarCollapsed = !APP_STATE.sidebarCollapsed;
  const sidebar = document.getElementById('app-sidebar');
  const main = document.getElementById('app-main-wrapper');
  const icon = document.getElementById('rail-toggle-icon');
  sidebar.classList.toggle('sidebar-collapsed', APP_STATE.sidebarCollapsed);
  main.classList.toggle('main-expanded', APP_STATE.sidebarCollapsed);
  if (icon) icon.style.transform = APP_STATE.sidebarCollapsed ? 'rotate(180deg)' : 'rotate(0deg)';
  updateShellChrome();
}

function toggleNavCategory(catId) {
  APP_STATE.collapsedCategories[catId] = !APP_STATE.collapsedCategories[catId];
  updateShellChrome();
}

function toggleSidebar(open) {
  const sidebar = document.getElementById('app-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  if (open) {
    sidebar.classList.add('drawer-open');
    backdrop.classList.remove('hidden');
  } else {
    sidebar.classList.remove('drawer-open');
    backdrop.classList.add('hidden');
  }
}

function navigateTo(viewId) {
  if (!APP_STATE.currentUser || !APP_STATE.currentRole) return;
  const allowed = ALLOWED_VIEWS_BY_ROLE[APP_STATE.currentRole];
  APP_STATE.currentView = allowed && allowed.has(viewId) ? viewId : 'dashboard';
  toggleSidebar(false);
  updateShellChrome();
  renderCurrentView();
  if (APP_STATE.currentView === 'messages') startChatPolling();
  else stopChatPolling();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateShellChrome() {
  const role = APP_STATE.currentRole;
  const user = APP_STATE.currentUser;
  if (!role || !user) return;
  const isSlim = APP_STATE.sidebarCollapsed;

  document.getElementById('sidebar-role-badge').textContent = role.toUpperCase();
  document.getElementById('sidebar-user-avatar').textContent = user.initials || computeInitials(user.name);
  document.getElementById('sidebar-user-name').textContent = user.name || 'PUP User';
  document.getElementById('sidebar-user-sub').textContent = user.subtitle || user.section || user.department || user.email || '';

  const primaryNavigation = document.getElementById('primary-navigation');
  primaryNavigation.innerHTML = (PRIMARY_NAV_ITEMS[role] || []).map(item => {
    const active = APP_STATE.currentView === item.id ||
      (role === 'student' && item.id === 'appointments' && APP_STATE.currentView === 'book');
    return `
      <button type="button" onclick="navigateTo('${escapeHtml(item.id)}')" class="primary-nav-link ${active ? 'is-active' : ''}" ${active ? 'aria-current="page"' : ''}>
        ${escapeHtml(item.label)}
      </button>
    `;
  }).join('');

  const categories = [...(ROLE_NAV_CATEGORIES[role] || []), INSTITUTIONAL_NAV_CATEGORY];
  const navContainer = document.getElementById('sidebar-nav');

  navContainer.innerHTML = categories.map(cat => {
    const isFolded = !!APP_STATE.collapsedCategories[cat.id];
    return `
      <div class="nav-category-card">
        <button type="button" onclick="toggleNavCategory('${escapeHtml(cat.id)}')" title="${escapeHtml(cat.title)}" class="nav-category-btn">
          <div class="flex-row-start min-w-0">
            <span class="nav-category-icon">
              <svg class="icon-sm" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="${cat.icon}"/>
              </svg>
            </span>
            <span class="sidebar-hide-collapsed caption-text nav-category-title truncate">${escapeHtml(cat.title)}</span>
          </div>
          <svg class="sidebar-hide-collapsed nav-chevron ${isFolded ? 'is-folded' : ''}" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/>
          </svg>
        </button>

        <div class="${isFolded && !isSlim ? 'hidden' : 'nav-items-list'}">
          ${cat.items.map(item => {
            const active = APP_STATE.currentView === item.id;
            return `
              <button type="button" onclick="navigateTo('${escapeHtml(item.id)}')" title="${escapeHtml(item.label)}" class="nav-item-btn ${isSlim ? 'is-slim' : ''} ${active ? 'is-active' : ''}">
                <svg class="icon-sm shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="${item.icon}"/>
                </svg>
                <span class="sidebar-hide-collapsed truncate">${escapeHtml(item.label)}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }).join('');

  const viewTitles = {
    dashboard: {
      student: ['Student Base of Operations', 'Iskolar Consultation Command Center'],
      professor: ['Faculty Base of Operations', 'Advising & Schedule Command Center'],
      admin: ['Executive Base of Operations', 'University-Wide Consultation Telemetry']
    },
    book: { student: ['Book Consultation', '3-Step Faculty Advising Scheduler'] },
    appointments: { student: ['My Appointments', 'Consultation Schedule & Signed Archive'] },
    calendar: { professor: ['Consultation Calendar', 'Dynamic Semester Advising Calendar'] },
    requests: { professor: ['Consultation Requests', 'Student Advising Queue & Signed Archive'] },
    availability: { professor: ['Manage Availability', 'Day-Grouped Weekly Consultation Slots'] },
    messages: {
      student: ['Consultation Chat', 'Direct Academic Advising & File Thread'],
      professor: ['Student Messages', 'Pre-Session Advising & File Thread']
    },
    documents: {
      student: ['Document Requests', 'OJT Endorsements, Clearances & Slips'],
      professor: ['Endorsements & Clearances', 'Student Document Sign-Off Queue']
    },
    'faculty-roster': { admin: ['Campuses & Colleges', 'PUP Campus, Building & College Registry'] },
    'all-appointments': { admin: ['Master Schedule Log', 'All Campus Consultation Records'] },
    announcements: { admin: ['Campus Advisories', 'Official PUP Consultation Bulletins'] },
    about: { [role]: ['About Sintalaan', 'Polytechnic University of the Philippines'] },
    help: { [role]: ['Help Center & FAQs', 'Guidelines, Policies & Support'] }
  };

  const pair = (viewTitles[APP_STATE.currentView] && viewTitles[APP_STATE.currentView][role]) || ['Sintalaan', 'PUP Consultation Portal'];
  document.getElementById('topbar-breadcrumb').textContent = pair[0];
  document.getElementById('topbar-page-title').textContent = pair[1];
}

// =============================================================================
// 6. PUBLIC PAGES & AUTHENTICATION FLOW
// =============================================================================
function togglePublicMobileMenu(forceState) {
  document.querySelectorAll('.public-mobile-drawer').forEach(drawer => {
    const nextOpen = typeof forceState === 'boolean' ? forceState : drawer.classList.contains('hidden');
    drawer.classList.toggle('hidden', !nextOpen);
  });
}

function showPublicView(view = 'home', anchorId = '') {
  toggleSidebar(false);
  togglePublicMobileMenu(false);
  APP_STATE.publicView = view === 'help' ? 'help' : 'home';

  const homeEl = document.getElementById('public-home');
  const helpEl = document.getElementById('public-help');
  const authEl = document.getElementById('auth-screen');
  const shellEl = document.getElementById('app-shell');

  if (shellEl) shellEl.classList.add('hidden');
  if (authEl) authEl.classList.add('hidden');
  if (homeEl) homeEl.classList.toggle('hidden', APP_STATE.publicView !== 'home');
  if (helpEl) helpEl.classList.toggle('hidden', APP_STATE.publicView !== 'help');

  if (APP_STATE.publicView === 'help') {
    renderPublicHelpFaqs();
  }

  if (anchorId) {
    requestAnimationFrame(() => {
      const target = document.getElementById(anchorId);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function showAuthScreen(defaultTab = 'signin') {
  toggleSidebar(false);
  togglePublicMobileMenu(false);
  const homeEl = document.getElementById('public-home');
  const helpEl = document.getElementById('public-help');
  const authEl = document.getElementById('auth-screen');
  const shellEl = document.getElementById('app-shell');

  if (homeEl) homeEl.classList.add('hidden');
  if (helpEl) helpEl.classList.add('hidden');
  if (shellEl) shellEl.classList.add('hidden');
  if (authEl) authEl.classList.remove('hidden');

  if (defaultTab === 'register' || defaultTab === 'signin') {
    switchAuthTab(defaultTab);
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function togglePasswordVisibility(inputId, btnEl) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const isPassword = input.type === 'password';
  input.type = isPassword ? 'text' : 'password';
  if (btnEl) {
    btnEl.setAttribute('aria-pressed', isPassword ? 'true' : 'false');
    btnEl.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
    const showIcon = btnEl.querySelector('.eye-show-icon');
    const hideIcon = btnEl.querySelector('.eye-hide-icon');
    if (showIcon) showIcon.classList.toggle('hidden', isPassword);
    if (hideIcon) hideIcon.classList.toggle('hidden', !isPassword);
  }
}

function switchAuthTab(tab) {
  const loginForm = document.getElementById('pup-login-form');
  const regForm = document.getElementById('pup-register-form');
  const signInBtn = document.getElementById('tab-signin-btn');
  const regBtn = document.getElementById('tab-register-btn');
  const titleEl = document.getElementById('auth-card-title');
  const subEl = document.getElementById('auth-card-sub');
  document.getElementById('login-error-box').classList.add('hidden');

  if (tab === 'register') {
    loginForm.classList.add('hidden');
    regForm.classList.remove('hidden');
    regBtn.classList.add('is-active');
    regBtn.setAttribute('aria-selected', 'true');
    signInBtn.classList.remove('is-active');
    signInBtn.setAttribute('aria-selected', 'false');
    if (titleEl) titleEl.textContent = 'Create your account';
    if (subEl) subEl.textContent = 'Register with your Gmail, Yahoo, or institutional email to access Sintalaan.';
  } else {
    regForm.classList.add('hidden');
    loginForm.classList.remove('hidden');
    signInBtn.classList.add('is-active');
    signInBtn.setAttribute('aria-selected', 'true');
    regBtn.classList.remove('is-active');
    regBtn.setAttribute('aria-selected', 'false');
    if (titleEl) titleEl.textContent = 'Log in to your account';
    if (subEl) subEl.textContent = 'Welcome back! Enter your Email or Yahoo credentials to continue.';
  }
}

async function applyAuthenticatedSession(user) {
  if (!user || !['student', 'professor', 'admin'].includes(user.role)) {
    throw new Error('Invalid account role returned by authentication server.');
  }
  APP_STATE.currentUser = user;
  APP_STATE.currentRole = user.role;
  APP_STATE.currentView = 'dashboard';
  resetAppDataCollections();

  if (user.role === 'student') {
    const inferredNo = user.studentNumber || (user.subtitle && user.subtitle.includes('•') ? user.subtitle.split('•')[1].trim() : '');
    APP_STATE.bookingDraft.groupMembers = [{
      name: user.name || '',
      studentNo: inferredNo
    }];
    APP_STATE.bookingDraft.groupCount = 1;
  }

  try {
    await ApiService.loadBootstrapData();
  } catch (err) {
    showToast('Workspace Sync Warning', err.message || 'Unable to load initial records from server.', 'warning');
  }

  const homeEl = document.getElementById('public-home');
  const helpEl = document.getElementById('public-help');
  if (homeEl) homeEl.classList.add('hidden');
  if (helpEl) helpEl.classList.add('hidden');
  document.getElementById('auth-screen').classList.add('hidden');
  document.getElementById('app-shell').classList.remove('hidden');
  updateShellChrome();
  renderNotifications();
  renderCurrentView();
  if (user.mustChangePassword) openChangePasswordModal(true);
}

async function signOut() {
  const btn = document.getElementById('sign-out-btn');
  await runWithActionLock('auth:logout', btn, 'Signing out...', async () => {
    stopChatPolling();
    await ApiService.logout();
    APP_STATE.currentUser = null;
    APP_STATE.currentRole = null;
    resetAppDataCollections();
    document.getElementById('pup-login-form').reset();
    document.getElementById('pup-register-form').reset();
    document.getElementById('login-error-box').classList.add('hidden');
    showPublicView('home');
    showToast('Signed Out', 'You have been logged out of Sintalaan.', 'info');
  });
}

document.getElementById('pup-login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const errorBox = document.getElementById('login-error-box');
  const errorText = document.getElementById('login-error-text');
  const submitBtn = document.getElementById('login-submit-btn');

  if (!isValidEmail(email)) {
    errorText.textContent = 'Please enter a valid email address (e.g., you@gmail.com or you@yahoo.com).';
    errorBox.classList.remove('hidden');
    return;
  }
  if (!password) {
    errorText.textContent = 'Please enter your password.';
    errorBox.classList.remove('hidden');
    return;
  }

  await runWithActionLock('auth:login', submitBtn, 'Signing in...', async () => {
    try {
      const data = await ApiService.login(email, password);
      if (!data || !data.user) {
        throw new Error('Server response did not include an authenticated user record.');
      }
      errorBox.classList.add('hidden');
      await applyAuthenticatedSession(data.user);
      showToast('Signed In', `Welcome back, ${data.user.name}.`, 'success');
    } catch (err) {
      errorText.textContent = err.message || 'Unable to sign in.';
      errorBox.classList.remove('hidden');
    }
  });
});

document.getElementById('pup-register-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('reg-name').value.trim();
  const studentNumber = document.getElementById('reg-id').value.trim();
  const section = document.getElementById('reg-section').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const errorBox = document.getElementById('login-error-box');
  const errorText = document.getElementById('login-error-text');
  const submitBtn = document.getElementById('reg-submit-btn');

  if (!name || !studentNumber || !section) {
    errorText.textContent = 'Please complete your Full Name, Student/Employee No., and Course & Section / Dept.';
    errorBox.classList.remove('hidden');
    return;
  }
  if (!isValidEmail(email)) {
    errorText.textContent = 'Please enter a valid email address (e.g., you@gmail.com or you@yahoo.com).';
    errorBox.classList.remove('hidden');
    return;
  }
  if (password.length < 8) {
    errorText.textContent = 'Password must be at least 8 characters long.';
    errorBox.classList.remove('hidden');
    return;
  }

  await runWithActionLock('auth:register', submitBtn, 'Creating Account...', async () => {
    try {
      const data = await ApiService.register({ name, studentNumber, section, email, password });
      if (!data || !data.user) {
        throw new Error('Server response did not include the registered user record.');
      }
      errorBox.classList.add('hidden');
      await applyAuthenticatedSession(data.user);
      showToast('Account Created', `Welcome to Sintalaan, ${data.user.name}.`, 'success');
    } catch (err) {
      errorText.textContent = err.message || 'Unable to create account.';
      errorBox.classList.remove('hidden');
    }
  });
});

// =============================================================================
// 7. NOTIFICATIONS POPOVER
// =============================================================================
function toggleNotifications() {
  const pop = document.getElementById('notif-popover');
  const bell = document.getElementById('notif-bell-btn');
  const willShow = pop.classList.contains('hidden');
  pop.classList.toggle('hidden', !willShow);
  if (bell) bell.setAttribute('aria-expanded', willShow ? 'true' : 'false');
  renderNotifications();
}

function renderNotifications() {
  const unreadCount = APP_STATE.notifications.filter(n => n.unread).length;
  const badge = document.getElementById('notif-unread-badge');
  const popCount = document.getElementById('notif-popover-count');
  badge.textContent = String(unreadCount);
  badge.classList.toggle('hidden', unreadCount === 0);
  popCount.textContent = `${unreadCount} New`;

  const list = document.getElementById('notif-list');
  if (!APP_STATE.notifications.length) {
    list.innerHTML = `<div class="notif-item text-center caption-text text-muted">You are all caught up — no notifications yet.</div>`;
    return;
  }
  list.innerHTML = APP_STATE.notifications.map(n => `
    <div class="notif-item ${n.unread ? 'is-unread' : ''}">
      <div class="notif-item-head">
        <p class="text-xs font-bold text-maroon">${escapeHtml(n.title)}</p>
        <span class="caption-text text-gray-soft shrink-0">${escapeHtml(n.time)}</span>
      </div>
      <p class="caption-text text-muted">${escapeHtml(n.desc)}</p>
    </div>
  `).join('');
}

async function markAllNotificationsRead() {
  const btn = document.getElementById('notif-read-all-btn');
  if (!APP_STATE.notifications.length) {
    showToast('No Notifications', 'There are no notifications to mark as read.', 'info');
    return;
  }
  await runWithActionLock('notif:read-all', btn, 'Updating...', async () => {
    try {
      const data = await ApiService.request('/notifications/read-all', { method: 'PATCH' });
      if (Array.isArray(data.notifications)) {
        APP_STATE.notifications = data.notifications;
      } else {
        APP_STATE.notifications.forEach(n => { n.unread = false; });
      }
      renderNotifications();
      showToast('Notifications Cleared', 'All alerts marked as read.', 'info');
    } catch (err) {
      showToast('Action Failed', err.message || 'Could not update notifications.', 'danger');
    }
  });
}

// =============================================================================
// 8. MASTER VIEW ROUTER (WITH FOCUS & SCROLL PRESERVATION)
// =============================================================================
function renderCurrentView() {
  const container = document.getElementById('workspace-content');
  const role = APP_STATE.currentRole;
  const view = APP_STATE.currentView;
  if (!role || !APP_STATE.currentUser) return;

  const activeEl = document.activeElement;
  const activeId = activeEl && activeEl.id && container.contains(activeEl) ? activeEl.id : null;
  const selStart = activeId && typeof activeEl.selectionStart === 'number' ? activeEl.selectionStart : null;
  const selEnd = activeId && typeof activeEl.selectionEnd === 'number' ? activeEl.selectionEnd : null;

  const prevThreadScroll = container.querySelector('.chat-threads-list')?.scrollTop ?? null;
  const prevMsgScroll = container.querySelector('.chat-messages-scroll')?.scrollTop ?? null;

  let html = '';
  if (view === 'about') html = renderAboutView();
  else if (view === 'help') html = renderHelpView();
  else if (role === 'student') {
    if (view === 'dashboard') html = renderStudentDashboard();
    else if (view === 'book') html = renderStudentBookingFlow();
    else if (view === 'appointments') html = renderStudentAppointments();
    else if (view === 'messages') html = renderMessagesView('student');
    else if (view === 'documents') html = renderDocumentsView('student');
  } else if (role === 'professor') {
    if (view === 'dashboard') html = renderProfessorDashboard();
    else if (view === 'calendar') html = renderProfessorCalendar();
    else if (view === 'requests') html = renderProfessorRequests();
    else if (view === 'availability') html = renderProfessorAvailability();
    else if (view === 'messages') html = renderMessagesView('professor');
    else if (view === 'documents') html = renderDocumentsView('professor');
  } else if (role === 'admin') {
    if (view === 'dashboard') html = renderAdminDashboard();
    else if (view === 'faculty-roster') html = renderAdminFacultyRoster();
    else if (view === 'all-appointments') html = renderAdminMasterAppointments();
    else if (view === 'announcements') html = renderAdminAnnouncements();
  }

  container.innerHTML = `<div class="view-animate-in">${html}</div>`;

  if (prevThreadScroll !== null) {
    const newThreadList = container.querySelector('.chat-threads-list');
    if (newThreadList) newThreadList.scrollTop = prevThreadScroll;
  }
  if (prevMsgScroll !== null) {
    const newMsgList = container.querySelector('.chat-messages-scroll');
    if (newMsgList) newMsgList.scrollTop = prevMsgScroll;
  }

  if (activeId) {
    const restored = document.getElementById(activeId);
    if (restored) {
      restored.focus();
      if (selStart !== null && typeof restored.setSelectionRange === 'function') {
        restored.setSelectionRange(selStart, selEnd);
      }
    }
  }
}

function openChangePasswordModal(forced = false) {
  openModal(`
    <form onsubmit="submitChangePassword(event)" class="panel-pad hierarchy-stack-16">
      <div class="modal-header">
        <div>
          <span class="caption-text font-bold text-crimson uppercase">Account Security</span>
          <h3 class="text-lg font-extrabold text-maroon">${forced ? 'Update Temporary Password' : 'Change Password'}</h3>
        </div>
        ${forced ? '' : '<button type="button" onclick="closeModal()" class="modal-close-btn" aria-label="Close modal">✕</button>'}
      </div>
      ${forced ? '<p class="text-sm text-muted">Your account was created with a temporary password. Please set a new password to continue.</p>' : ''}
      <div class="hierarchy-tight-8">
        <label for="cp-current" class="field-label-sm">Current / Temporary Password *</label>
        <input id="cp-current" type="password" required class="form-input" />
      </div>
      <div class="hierarchy-tight-8">
        <label for="cp-new" class="field-label-sm">New Password (min. 8 characters) *</label>
        <input id="cp-new" type="password" required minlength="8" class="form-input" />
      </div>
      <div class="divider-top flex-row-end">
        ${forced ? '' : '<button type="button" onclick="closeModal()" class="btn btn-neutral">Cancel</button>'}
        <button id="cp-submit-btn" type="submit" class="btn btn-crimson">Save New Password</button>
      </div>
    </form>
  `);
}

async function submitChangePassword(e) {
  e.preventDefault();
  const currentPassword = document.getElementById('cp-current').value;
  const newPassword = document.getElementById('cp-new').value;
  const btn = document.getElementById('cp-submit-btn');

  await runWithActionLock('auth:change-password', btn, 'Saving...', async () => {
    try {
      await ApiService.request('/auth/change-password', {
        method: 'PATCH',
        body: JSON.stringify({ currentPassword, newPassword })
      });
      if (APP_STATE.currentUser) APP_STATE.currentUser.mustChangePassword = false;
      closeModal();
      showToast('Password Updated', 'Your new password has been saved.', 'success');
    } catch (err) {
      showToast('Update Failed', err.message || 'Unable to change password.', 'danger');
    }
  });
}

// =============================================================================
// 9A. STUDENT PORTAL VIEWS & API ACTIONS
// =============================================================================
function startFreshBookingFlow() {
  const user = APP_STATE.currentUser;
  const inferredNo = user ? (user.studentNumber || (user.subtitle && user.subtitle.includes('•') ? user.subtitle.split('•')[1].trim() : '')) : '';
  APP_STATE.bookingDraft.step = 1;
  APP_STATE.bookingDraft.selectedFacultyId = null;
  APP_STATE.bookingDraft.selectedSlotIds = [];
  APP_STATE.bookingDraft.lastBookedReceipt = null;
  APP_STATE.bookingDraft.attachedFile = null;
  APP_STATE.bookingDraft.notes = '';
  APP_STATE.bookingDraft.groupCount = 1;
  APP_STATE.bookingDraft.groupMembers = [{ name: user ? user.name : '', studentNo: inferredNo }];
  navigateTo('book');
}

function renderStudentDashboard() {
  const user = APP_STATE.currentUser;
  const today = getToday();
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const myApts = APP_STATE.appointments.filter(a => a.studentId === user.id && !['Cancelled', 'Declined', 'Completed', 'No-Show'].includes(a.status));
  const pendingCount = myApts.filter(a => ['Pending', 'Student Reschedule Requested', 'Reschedule Proposed', 'Cancellation Requested'].includes(a.status)).length;
  const getScheduledDate = apt => parseDateKey(
    apt.status === 'Reschedule Proposed' && apt.proposedSchedule ? apt.proposedSchedule.date : apt.date
  );
  const nextSession = myApts
    .filter(apt => getScheduledDate(apt).getTime() >= todayMidnight.getTime())
    .sort((a, b) => getScheduledDate(a) - getScheduledDate(b))[0] || null;
  const rescheduleApt = myApts.find(a => a.status === 'Reschedule Proposed' && a.proposedSchedule);
  const readyDocs = APP_STATE.documents.filter(d => d.status === 'Ready for Pickup').length;

  return `
    <div class="hierarchy-section-32">
      <section class="pup-hero-gradient dashboard-welcome">
        <div class="dashboard-welcome-inner">
          <div class="hierarchy-stack-16">
            <span class="caption-text font-bold uppercase text-amber-light">Your campus, connected</span>
            <div class="hierarchy-tight-8">
              <h2>Welcome, ${escapeHtml(user.name)}.</h2>
              <p class="text-sm text-rose-light">Make time for your next academic consultation.</p>
            </div>
          </div>
          <button type="button" onclick="startFreshBookingFlow()" class="btn btn-crimson btn-lg dashboard-primary-action">
            <span aria-hidden="true">＋</span> Book consultation
          </button>
        </div>
      </section>

      ${rescheduleApt ? `
        <section class="glass-panel panel-pad border-accent-blue" aria-labelledby="reschedule-alert-title">
          <div class="flex-row-between">
            <div class="hierarchy-tight-8">
              <div class="flex-row-start">${renderStatusBadge('Reschedule Proposed')}<span class="font-mono caption-text">${escapeHtml(rescheduleApt.id)}</span></div>
              <h3 id="reschedule-alert-title" class="text-base font-bold text-maroon">Review a proposed schedule change</h3>
              <p class="text-sm text-muted">${escapeHtml(rescheduleApt.facultyName)} · ${escapeHtml(rescheduleApt.proposedSchedule.date)} · ${escapeHtml(rescheduleApt.proposedSchedule.time)}</p>
              <p class="caption-text text-muted">${escapeHtml(rescheduleApt.proposedSchedule.reason)}</p>
            </div>
            <div class="flex-row-start shrink-0">
              <button type="button" onclick="respondToReschedule('${escapeHtml(rescheduleApt.id)}', true, this)" class="btn btn-emerald">Accept change</button>
              <button type="button" onclick="respondToReschedule('${escapeHtml(rescheduleApt.id)}', false, this)" class="btn btn-outline-danger">Keep original</button>
            </div>
          </div>
        </section>
      ` : ''}

      <section class="grid-3" aria-label="Consultation summary">
        <article class="glass-panel panel-pad">
          <div class="flex-row-start">
            <span class="summary-icon summary-icon-green" aria-hidden="true">✓</span>
            <span class="text-sm text-muted">Upcoming consultations</span>
          </div>
          <p class="text-3xl font-bold text-maroon mt-12">${String(myApts.length).padStart(2, '0')}</p>
          <p class="caption-text text-muted mt-4">Confirmed and awaiting a reply</p>
        </article>
        <article class="glass-panel panel-pad">
          <div class="flex-row-start">
            <span class="summary-icon summary-icon-amber" aria-hidden="true">◷</span>
            <span class="text-sm text-muted">Pending requests</span>
          </div>
          <p class="text-3xl font-bold text-maroon mt-12">${String(pendingCount).padStart(2, '0')}</p>
          <p class="caption-text text-muted mt-4">Waiting for a faculty response</p>
        </article>
        <article class="glass-panel panel-pad">
          <div class="flex-row-start">
            <span class="summary-icon summary-icon-blue" aria-hidden="true">▤</span>
            <span class="text-sm text-muted">Ready documents</span>
          </div>
          <p class="text-3xl font-bold text-maroon mt-12">${String(readyDocs).padStart(2, '0')}</p>
          <p class="caption-text text-muted mt-4">Available to collect or review</p>
        </article>
      </section>

      <section class="grid-12">
        <div class="col-span-8 glass-panel panel-pad hierarchy-stack-16">
          <div class="flex-row-between">
            <div>
              <h3 class="text-lg font-bold text-maroon">Your active schedule</h3>
              <p class="caption-text text-muted">Appointments and requests in one place</p>
            </div>
            <button type="button" onclick="navigateTo('appointments')" class="link-btn">View all</button>
          </div>

          <div class="hierarchy-stack-16">
            ${myApts.length ? myApts.map(apt => {
              const dispDate = apt.status === 'Reschedule Proposed' && apt.proposedSchedule ? `Proposed · ${apt.proposedSchedule.date}` : apt.date;
              const dispTime = apt.status === 'Reschedule Proposed' && apt.proposedSchedule ? apt.proposedSchedule.time : apt.time;
              const dispMode = apt.status === 'Reschedule Proposed' && apt.proposedSchedule ? apt.proposedSchedule.mode : apt.mode;
              return `
                <article class="dashboard-appointment hierarchy-stack-16">
                  <div class="flex-row-between">
                    <span class="caption-text font-semibold uppercase text-muted">${escapeHtml(dispDate)}</span>
                    ${renderStatusBadge(apt.status)}
                  </div>
                  <div class="hierarchy-tight-8">
                    <h4 class="text-base font-bold text-maroon">${escapeHtml(apt.facultyName)}</h4>
                    <p class="text-sm text-gray-mid">${escapeHtml(dispTime)} · ${escapeHtml(dispMode)}</p>
                    <p class="text-sm text-gray-mid">${escapeHtml(apt.topic)}</p>
                  </div>
                  <div class="flex-row-start">
                    ${renderModeBadge(dispMode)}
                    ${apt.groupMembers && apt.groupMembers.length > 1 ? `<span class="caption-text text-muted">Group of ${apt.groupMembers.length}</span>` : ''}
                  </div>
                  <div class="grid-2">
                    <button type="button" onclick="openAppointmentChat('${escapeHtml(apt.id)}')" class="dashboard-secondary-action">Open consultation &amp; chat</button>
                    <button type="button" onclick="openAppointmentDetailsModal('${escapeHtml(apt.id)}')" class="dashboard-secondary-action">View appointment</button>
                  </div>
                  <details class="dashboard-more-options">
                    <summary>More appointment options</summary>
                    <div class="flex-row-start pt-12">
                      ${apt.status === 'Pending' || apt.status === 'Confirmed' ? `<button type="button" onclick="openStudentRescheduleModal('${escapeHtml(apt.id)}')" class="btn btn-sm btn-outline-blue">Request a change</button>` : ''}
                      ${apt.status === 'Pending' || apt.status === 'Confirmed' ? `<button type="button" onclick="openCancelAppointmentModal('${escapeHtml(apt.id)}')" class="btn btn-sm btn-outline-danger">Cancel appointment</button>` : ''}
                    </div>
                    <div class="mt-12 text-sm text-muted hierarchy-tight-8">
                      <p><strong>Location:</strong> ${escapeHtml(apt.location || 'TBA')}</p>
                      <p><strong>Preparation notes:</strong> ${escapeHtml(apt.notes || 'None provided')}</p>
                      ${apt.groupMembers && apt.groupMembers.length ? `<p><strong>Group members:</strong> ${apt.groupMembers.map(m => `${escapeHtml(m.name)} (${escapeHtml(m.studentNo)})`).join(', ')}</p>` : ''}
                    </div>
                  </details>
                </article>
              `;
            }).join('') : `
              <div class="empty-state-box hierarchy-tight-8">
                <h4 class="font-bold text-maroon">No upcoming consultations yet</h4>
                <p class="text-sm text-muted">Choose a faculty member and find a time that works for you.</p>
                <div class="pt-8">
                  <button type="button" onclick="startFreshBookingFlow()" class="btn btn-crimson">Find a professor</button>
                </div>
              </div>
            `}
          </div>
        </div>

        <aside class="col-span-4 glass-panel panel-pad hierarchy-stack-16" aria-label="Next steps">
          <div class="hierarchy-tight-8">
            <span class="caption-text font-semibold uppercase text-crimson">Up next</span>
            <h3 class="text-lg font-bold text-maroon">${nextSession ? escapeHtml(nextSession.topic) : 'Your next consultation'}</h3>
            ${nextSession ? `
              <p class="text-sm text-gray-mid">${escapeHtml(nextSession.facultyName)}</p>
              <p class="text-sm text-gray-mid">${escapeHtml(nextSession.status === 'Reschedule Proposed' && nextSession.proposedSchedule ? nextSession.proposedSchedule.date : nextSession.date)} · ${escapeHtml(nextSession.status === 'Reschedule Proposed' && nextSession.proposedSchedule ? nextSession.proposedSchedule.time : nextSession.time)}</p>
              <div class="flex-row-start pt-4">
                ${renderStatusBadge(nextSession.status)}
                ${renderModeBadge(nextSession.status === 'Reschedule Proposed' && nextSession.proposedSchedule ? nextSession.proposedSchedule.mode : nextSession.mode)}
              </div>
              <div class="pt-8">
                <button type="button" onclick="openAppointmentChat('${escapeHtml(nextSession.id)}')" class="btn btn-crimson btn-block btn-lg">Open consultation</button>
              </div>
            ` : `
              <p class="text-sm text-muted">Book a consultation to see your upcoming plan here.</p>
              <div class="pt-8">
                <button type="button" onclick="startFreshBookingFlow()" class="btn btn-crimson btn-block btn-lg">Book consultation</button>
              </div>
            `}
          </div>

          <div class="divider-top hierarchy-stack-16">
            <h4 class="font-bold text-maroon">Prepare before you meet</h4>
            <ol class="ol-list">
              <li>Review your consultation purpose.</li>
              <li>Attach relevant questions or drafts.</li>
              <li>Check your time and meeting details.</li>
            </ol>
            <button type="button" onclick="navigateTo('documents')" class="btn btn-sm btn-outline-blue">
              <span aria-hidden="true">▤</span> ${readyDocs} document${readyDocs === 1 ? '' : 's'} ready
            </button>
          </div>
        </aside>
      </section>
    </div>
  `;
}

// --- Guarded 3-Step Booking Flow ---
function setBookingStep(step) {
  const draft = APP_STATE.bookingDraft;
  if (step > 1 && !draft.selectedFacultyId) {
    showToast('Professor Selection Required', 'Please choose a faculty advisor in Step 1 first.', 'warning');
    draft.step = 1;
    renderCurrentView();
    return;
  }
  if (step === 3 && !draft.selectedSlotIds.length) {
    showToast('Time Window Required', 'Please pick at least one available time window in Step 2.', 'warning');
    draft.step = 2;
    renderCurrentView();
    return;
  }
  draft.step = step;
  renderCurrentView();
}

function updateBookingSearch(val) {
  APP_STATE.bookingDraft.searchQuery = val;
  scheduleDebouncedRender();
}

function updateBookingCollege(col) {
  APP_STATE.bookingDraft.selectedCollege = col;
  renderCurrentView();
}

function selectFacultyAndProceed(facId) {
  APP_STATE.bookingDraft.selectedFacultyId = facId;
  APP_STATE.bookingDraft.selectedSlotIds = [];
  APP_STATE.bookingDraft.lastBookedReceipt = null;
  const fac = APP_STATE.faculty.find(f => f.id === facId);
  const slots = fac && Array.isArray(fac.slots) ? fac.slots : [];
  if (slots.length) {
    const firstOpen = slots.find(s => s.status === 'available') || slots[0];
    const parsed = parseDateKey(firstOpen.day);
    APP_STATE.bookingDraft.selectedCalendarDay = firstOpen.day;
    APP_STATE.bookingDraft.calendarYear = parsed.getFullYear();
    APP_STATE.bookingDraft.calendarMonth = parsed.getMonth();
  } else {
    const now = getToday();
    APP_STATE.bookingDraft.calendarYear = now.getFullYear();
    APP_STATE.bookingDraft.calendarMonth = now.getMonth();
    APP_STATE.bookingDraft.selectedCalendarDay = formatDateKey(now);
  }
  APP_STATE.bookingDraft.step = 2;
  renderCurrentView();
}

function setStudentBookingMonthYear(year, month) {
  APP_STATE.bookingDraft.calendarYear = Number(year);
  APP_STATE.bookingDraft.calendarMonth = Number(month);
  renderCurrentView();
}

function shiftStudentBookingCalendarMonth(delta) {
  const draft = APP_STATE.bookingDraft;
  const now = getToday();
  if (delta === 0) {
    draft.calendarYear = now.getFullYear();
    draft.calendarMonth = now.getMonth();
  } else {
    const dt = new Date(draft.calendarYear, draft.calendarMonth + delta, 1);
    draft.calendarYear = dt.getFullYear();
    draft.calendarMonth = dt.getMonth();
  }
  renderCurrentView();
}

function selectStudentBookingCalendarDay(dayKey) {
  APP_STATE.bookingDraft.selectedCalendarDay = dayKey;
  renderCurrentView();
}

function pickBookingSlot(slotId) {
  const list = APP_STATE.bookingDraft.selectedSlotIds;
  const idx = list.indexOf(slotId);
  if (idx > -1) list.splice(idx, 1);
  else list.push(slotId);
  renderCurrentView();
}

function clearBookingSelectedSlots() {
  APP_STATE.bookingDraft.selectedSlotIds = [];
  renderCurrentView();
}

function proceedToStep3() {
  if (!APP_STATE.bookingDraft.selectedFacultyId) {
    showToast('Professor Selection Required', 'Please select a faculty advisor first.', 'warning');
    setBookingStep(1);
    return;
  }
  if (!APP_STATE.bookingDraft.selectedSlotIds.length) {
    showToast('Select Time Slot(s)', 'Please select at least one green available time window first.', 'warning');
    return;
  }
  APP_STATE.bookingDraft.step = 3;
  renderCurrentView();
}

function setBookingGroupCount(countStr) {
  const count = Math.max(1, Number(countStr) || 1);
  const draft = APP_STATE.bookingDraft;
  draft.groupCount = count;
  while (draft.groupMembers.length < count) draft.groupMembers.push({ name: '', studentNo: '' });
  if (draft.groupMembers.length > count) draft.groupMembers = draft.groupMembers.slice(0, count);
  renderCurrentView();
}

function addBookingGroupMember() {
  const draft = APP_STATE.bookingDraft;
  draft.groupMembers.push({ name: '', studentNo: '' });
  draft.groupCount = draft.groupMembers.length;
  renderCurrentView();
}

function removeBookingGroupMember(idx) {
  const draft = APP_STATE.bookingDraft;
  if (idx <= 0 || draft.groupMembers.length <= 1) return;
  draft.groupMembers.splice(idx, 1);
  draft.groupCount = draft.groupMembers.length;
  renderCurrentView();
}

function updateBookingGroupMember(idx, field, val) {
  if (APP_STATE.bookingDraft.groupMembers[idx]) {
    APP_STATE.bookingDraft.groupMembers[idx][field] = val;
  }
}

function handleBookingFileSelect(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  const check = validateUploadFile(file);
  if (!check.valid) {
    input.value = '';
    APP_STATE.bookingDraft.attachedFile = null;
    const labelEl = document.getElementById('booking-file-label');
    if (labelEl) labelEl.textContent = '📄 Click to upload PDF, DOCX, or Image draft (Max 15 MB)';
    showToast('Invalid File', check.error, 'danger');
    return;
  }
  APP_STATE.bookingDraft.attachedFile = { name: file.name, size: check.formattedSize, fileObj: file };
  const labelEl = document.getElementById('booking-file-label');
  if (labelEl) labelEl.textContent = `📎 Attached: ${file.name} (${check.formattedSize})`;
  showToast('Document Attached', `${file.name} ready to upload with your booking.`, 'info');
}

function renderStudentBookingFlow() {
  const draft = APP_STATE.bookingDraft;
  const colleges = ['ALL', ...APP_STATE.colleges.map(c => c.code)];
  const q = draft.searchQuery.trim().toLowerCase();
  const today = getToday();

  const filteredFaculty = APP_STATE.faculty.filter(f => {
    if (!f.active) return false;
    const matchCol = draft.selectedCollege === 'ALL' || f.college === draft.selectedCollege;
    const matchQ = !q ||
      String(f.name || '').toLowerCase().includes(q) ||
      String(f.department || '').toLowerCase().includes(q) ||
      String(f.specialization || '').toLowerCase().includes(q);
    return matchCol && matchQ;
  });

  const selectedFac = draft.selectedFacultyId ? APP_STATE.faculty.find(f => f.id === draft.selectedFacultyId) : null;
  const allFacultySlots = selectedFac && Array.isArray(selectedFac.slots) ? selectedFac.slots : [];
  const selectedSlots = selectedFac ? allFacultySlots.filter(s => draft.selectedSlotIds.includes(s.id)) : [];

  return `
    <div class="hierarchy-group-24">
      <div class="hierarchy-tight-8">
        <button type="button" onclick="navigateTo('dashboard')" class="link-btn">← Back to dashboard</button>
        <h2 class="text-2xl font-bold text-maroon">Book a consultation</h2>
        <p class="text-sm text-muted">Connect with faculty at a time that works for you.</p>
      </div>

      <div class="glass-panel panel-pad">
        <div class="grid-step-3">
          ${[
            { num: 1, title: 'Select professor', sub: 'Search by college or topic' },
            { num: 2, title: 'Date & time', sub: 'Choose an available slot' },
            { num: 3, title: 'Add details', sub: 'Purpose, group members & files' }
          ].map(s => {
            const isActive = draft.step === s.num;
            const isDone = draft.step > s.num || (s.num === 3 && !!draft.lastBookedReceipt);
            return `
              <button type="button" onclick="setBookingStep(${s.num})" class="step-card ${isActive ? 'is-active' : isDone ? 'is-done' : ''}">
                <div class="flex-row-start">
                  <span class="step-badge">${isDone ? '✓' : s.num}</span>
                  <span class="text-sm font-extrabold text-maroon truncate">${s.title}</span>
                </div>
                <p class="caption-text text-muted mt-4">${s.sub}</p>
              </button>
            `;
          }).join('')}
        </div>

        ${!draft.selectedFacultyId && draft.step === 1 ? `
          <div class="alert-warning-banner mt-12">
            <span>⚠</span>
            <span>Select a faculty advisor below to unlock Step 2 (Availability Calendar) and Step 3 (Booking Confirmation).</span>
          </div>
        ` : ''}
      </div>

      ${draft.step === 1 ? `
        <div class="glass-panel panel-pad hierarchy-stack-16">
          <div class="flex-row-between">
            <div>
              <h2 class="text-xl font-extrabold text-maroon">Step 1: Choose Your Faculty Advisor</h2>
              <p class="caption-text text-muted mt-4">Filter by PUP college or specialization to inspect their availability calendar.</p>
            </div>
            <div class="mobile-scroll-row">
              ${colleges.map(c => `
                <button type="button" onclick="updateBookingCollege('${escapeHtml(c)}')" class="pill-filter-btn ${draft.selectedCollege === c ? 'is-active' : ''}">
                  ${c === 'ALL' ? 'All Colleges' : escapeHtml(c)}
                </button>
              `).join('')}
            </div>
          </div>

          <div class="search-input-wrap">
            <input id="booking-fac-search" type="text" value="${escapeHtml(draft.searchQuery)}" oninput="updateBookingSearch(this.value)" placeholder="Search faculty name, department, or research topic (e.g., Thesis, OJT, Software Engineering)..." class="search-input" />
            <svg class="search-input-icon" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
            ${draft.searchQuery ? `<button type="button" onclick="updateBookingSearch('')" class="search-clear-btn" aria-label="Clear search">✕</button>` : ''}
          </div>

          ${filteredFaculty.length ? `
            <div class="grid-2">
              ${filteredFaculty.map(fac => {
                const slots = Array.isArray(fac.slots) ? fac.slots : [];
                const openCount = slots.filter(s => s.status === 'available').length;
                const openDays = Array.from(new Set(slots.filter(s => s.status === 'available').map(s => s.day)));
                const colInfo = APP_STATE.colleges.find(c => c.code === fac.college);
                const campusInfo = colInfo ? APP_STATE.campuses.find(cmp => cmp.id === colInfo.campusId) : null;
                return `
                  <div class="glass-subpanel glass-hover-lift panel-pad flex-col-between">
                    <div class="hierarchy-tight-8">
                      <div class="flex-row-between">
                        <div class="flex-row-start">
                          <div class="avatar-square">${escapeHtml(fac.initials || computeInitials(fac.name))}</div>
                          <div>
                            <span class="badge-pill badge-rose">${escapeHtml(fac.college || 'PUP')} • ${escapeHtml(fac.department || 'Faculty')}</span>
                            <h3 class="text-base font-bold text-gray-dark mt-4">${escapeHtml(fac.name)}</h3>
                          </div>
                        </div>
                        ${renderStatusBadge(openCount > 0 ? 'Available' : 'Occupied')}
                      </div>
                      <p class="caption-text text-muted pt-8"><strong>Focus:</strong> ${escapeHtml(fac.specialization || 'Academic Advising')}</p>
                      <p class="caption-text text-gray-mid">📍 ${escapeHtml(fac.office || 'TBA')}${campusInfo ? ` (${escapeHtml(campusInfo.name)})` : ''}</p>
                      ${openDays.length ? `
                        <div class="flex-row-start pt-4">
                          <span class="caption-text font-bold text-emerald">Open Days:</span>
                          ${openDays.slice(0, 3).map(d => `<span class="badge-pill badge-emerald">${escapeHtml(d)}</span>`).join('')}
                        </div>
                      ` : ''}
                    </div>

                    <div class="divider-top flex-row-between mt-12">
                      <span class="caption-text font-bold text-emerald">${openCount} open slot${openCount === 1 ? '' : 's'}</span>
                      ${renderWinCtaButton({
                        defaultLabel: '<span>View Calendar &amp; Slots →</span>',
                        winLabel: '<span>🗓 Open Schedule!</span>',
                        onclick: `selectFacultyAndProceed('${escapeHtml(fac.id)}')`,
                        extraClasses: 'btn btn-crimson'
                      })}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          ` : `
            <div class="empty-state-box hierarchy-tight-8">
              <p class="text-sm font-bold text-maroon">No active faculty advisors match your filter</p>
              <p class="caption-text text-muted">${APP_STATE.faculty.length ? 'Try clearing your college filter or search keywords.' : 'Faculty profiles will appear once loaded from the server.'}</p>
            </div>
          `}
        </div>
      ` : ''}

      ${draft.step === 2 && selectedFac ? (() => {
        const monthData = buildDynamicMonthCells(draft.calendarYear, draft.calendarMonth);
        const availableDaysSet = new Set(allFacultySlots.filter(s => s.status === 'available').map(s => s.day));
        const uniqueOpenDays = Array.from(availableDaysSet);
        const activeDayKey = draft.selectedCalendarDay || uniqueOpenDays[0] || formatDateKey(today);
        const daySlots = allFacultySlots.filter(s => s.day === activeDayKey);
        const yearsList = [today.getFullYear() - 1, today.getFullYear(), today.getFullYear() + 1, today.getFullYear() + 2];

        return `
          <div class="hierarchy-group-24">
            <div class="glass-panel panel-pad hierarchy-stack-16">
              <div class="flex-row-between divider-bottom">
                <div class="flex-row-start">
                  <div class="avatar-square">${escapeHtml(selectedFac.initials || computeInitials(selectedFac.name))}</div>
                  <div>
                    <span class="caption-text font-bold uppercase text-crimson">Step 2: Dynamic Semester Availability Calendar</span>
                    <h3 class="text-lg font-black text-maroon">${escapeHtml(selectedFac.name)}</h3>
                    <p class="caption-text text-muted">${escapeHtml(selectedFac.collegeFull || selectedFac.college || '')} • 📍 ${escapeHtml(selectedFac.office || 'TBA')}</p>
                  </div>
                </div>
                <button type="button" onclick="setBookingStep(1)" class="btn btn-outline">← Change Faculty</button>
              </div>

              <div class="flex-row-between">
                <div class="flex-row-start">
                  <span class="caption-text font-bold text-maroon uppercase">Quick Open Days:</span>
                  ${uniqueOpenDays.length ? uniqueOpenDays.map(dayStr => {
                    const openCount = allFacultySlots.filter(s => s.day === dayStr && s.status === 'available').length;
                    const isCurrent = dayStr === activeDayKey;
                    return `
                      <button type="button" onclick="selectStudentBookingCalendarDay('${escapeHtml(dayStr)}')" class="btn btn-sm ${isCurrent ? 'btn-emerald' : 'btn-outline'}">
                        <span>✓ ${escapeHtml(dayStr)} (${openCount})</span>
                      </button>
                    `;
                  }).join('') : `<span class="caption-text font-semibold text-danger">No open days posted for this faculty member yet.</span>`}
                </div>

                <div class="flex-row-start text-xs">
                  <span class="badge-pill badge-emerald">● Available</span>
                  <span class="badge-pill badge-danger">● Full / Locked</span>
                </div>
              </div>
            </div>

            <div class="grid-12">
              <div class="col-span-7 glass-panel overflow-hidden">
                <div class="cal-header-bar">
                  <div class="flex-row-start">
                    <select aria-label="Select month" onchange="setStudentBookingMonthYear(${draft.calendarYear}, this.value)" class="cal-select">
                      ${MONTH_NAMES_FULL.map((mName, mIdx) => `<option value="${mIdx}" ${mIdx === draft.calendarMonth ? 'selected' : ''}>${mName}</option>`).join('')}
                    </select>
                    <select aria-label="Select year" onchange="setStudentBookingMonthYear(this.value, ${draft.calendarMonth})" class="cal-select">
                      ${yearsList.map(yr => `<option value="${yr}" ${yr === draft.calendarYear ? 'selected' : ''}>${yr}</option>`).join('')}
                    </select>
                  </div>
                  <div class="cal-nav-group">
                    <button type="button" onclick="shiftStudentBookingCalendarMonth(-1)" class="cal-nav-btn">← Prev</button>
                    <button type="button" onclick="shiftStudentBookingCalendarMonth(0)" class="cal-nav-btn is-today">Today</button>
                    <button type="button" onclick="shiftStudentBookingCalendarMonth(1)" class="cal-nav-btn">Next →</button>
                  </div>
                </div>

                <div class="cal-weekdays-row">
                  ${['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(wd => `<span class="caption-text font-black text-muted">${wd}</span>`).join('')}
                </div>

                <div class="cal-grid">
                  ${monthData.cells.map(cell => {
                    if (cell.empty) return `<div class="cal-cell is-empty"></div>`;
                    const openCount = allFacultySlots.filter(s => s.day === cell.key && s.status === 'available').length;
                    const totalCount = allFacultySlots.filter(s => s.day === cell.key).length;
                    const isSelected = cell.key === activeDayKey;
                    const stateCls = openCount > 0 ? 'is-open' : totalCount > 0 ? 'is-full' : '';
                    let statusTag = `<span class="caption-text text-gray-soft text-center">—</span>`;
                    if (openCount > 0) statusTag = `<span class="cal-tag-open truncate">✓ ${openCount} Open</span>`;
                    else if (totalCount > 0) statusTag = `<span class="cal-tag-full truncate">🔒 Full</span>`;

                    return `
                      <button type="button" onclick="selectStudentBookingCalendarDay('${escapeHtml(cell.key)}')" class="cal-cell ${stateCls} ${isSelected ? 'is-selected' : ''}">
                        <div class="flex-row-between w-full">
                          <span class="cal-day-num ${isSelected ? 'is-selected' : cell.isToday ? 'is-today' : ''}">${cell.dayNum}</span>
                          ${cell.isToday ? `<span class="caption-text font-bold text-crimson">Today</span>` : ''}
                        </div>
                        <div class="w-full mt-4">${statusTag}</div>
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>

              <div class="col-span-5 glass-panel panel-pad hierarchy-stack-16">
                <div class="flex-row-between divider-bottom">
                  <div>
                    <span class="caption-text font-bold uppercase text-crimson">Multiple Time Selection</span>
                    <h4 class="text-lg font-black text-maroon">${escapeHtml(activeDayKey)}</h4>
                  </div>
                  ${selectedSlots.length ? `<button type="button" onclick="clearBookingSelectedSlots()" class="link-btn">Clear All (${selectedSlots.length})</button>` : ''}
                </div>

                ${daySlots.length ? `
                  <div class="hierarchy-stack-16">
                    ${daySlots.map(slot => {
                      const isOccupied = slot.status !== 'available';
                      const isPicked = draft.selectedSlotIds.includes(slot.id);
                      if (isOccupied) {
                        return `
                          <div class="slot-card ${slot.status === 'blocked' ? 'slot-blocked' : 'slot-occupied'}">
                            <div>
                              <p class="text-sm font-black">${escapeHtml(slot.time)}</p>
                              <p class="caption-text mt-4">📍 ${escapeHtml(slot.room)}</p>
                            </div>
                            ${renderStatusBadge(slot.status === 'blocked' ? 'Blocked' : 'Occupied')}
                          </div>
                        `;
                      }
                      return `
                        <button type="button" onclick="pickBookingSlot('${escapeHtml(slot.id)}')" class="slot-card slot-available ${isPicked ? 'slot-selected' : ''}">
                          <div>
                            <p class="text-sm font-black text-maroon">${escapeHtml(slot.time)}</p>
                            <p class="caption-text text-gray-mid mt-4">📍 ${escapeHtml(slot.room)}</p>
                            <div class="mt-4">${renderModeBadge(slot.mode)}</div>
                          </div>
                          <div class="shrink-0">${renderStatusBadge(isPicked ? 'Confirmed' : 'Available')}</div>
                        </button>
                      `;
                    }).join('')}
                  </div>
                ` : `
                  <div class="empty-state-box hierarchy-tight-8">
                    <p class="text-sm font-bold text-maroon">No consultation hours on ${escapeHtml(activeDayKey)}</p>
                    <p class="caption-text text-muted">Select any green highlighted date on the calendar or switch months/years above.</p>
                  </div>
                `}

                <div class="divider-top hierarchy-stack-16">
                  <div class="info-card-white hierarchy-tight-8">
                    <span class="caption-text font-bold text-muted">Selected Time Windows Across Dates (${selectedSlots.length}):</span>
                    ${selectedSlots.length ? `
                      <div class="flex-row-start">
                        ${selectedSlots.map(s => `
                          <span class="badge-pill badge-emerald">
                            <span>${escapeHtml(s.day)} (${escapeHtml(s.time)})</span>
                            <button type="button" onclick="pickBookingSlot('${escapeHtml(s.id)}')" class="text-danger font-bold" aria-label="Remove slot">✕</button>
                          </span>
                        `).join('')}
                      </div>
                    ` : `<p class="text-xs font-bold text-maroon">None selected yet — click one or more Available slots above</p>`}
                  </div>
                  ${renderWinCtaButton({
                    defaultLabel: `<span>Continue with ${selectedSlots.length || ''} Selected Slot${selectedSlots.length === 1 ? '' : 's'} →</span>`,
                    winLabel: '<span>🎯 Proceed to Details &amp; Roster!</span>',
                    onclick: 'proceedToStep3()',
                    extraClasses: 'btn btn-crimson btn-block btn-lg'
                  })}
                </div>
              </div>
            </div>
          </div>
        `;
      })() : ''}

      ${draft.step === 3 && selectedFac ? (
        draft.lastBookedReceipt ? `
          <div class="glass-panel panel-pad-lg hierarchy-group-24 border-success-2">
            <div class="text-center hierarchy-stack-16">
              <div class="receipt-hero-icon">✓</div>
              <div class="hierarchy-tight-8">
                <span class="badge-pill status-amber uppercase">🕒 Appointment Submitted • Awaiting Faculty Confirmation</span>
                <h2 class="text-2xl font-black text-maroon">Consultation Slot(s) Locked &amp; Sent!</h2>
                <p class="text-sm text-muted">Your consultation request has been queued for <strong>${escapeHtml(draft.lastBookedReceipt.facultyName)}</strong>.</p>
              </div>
            </div>

            <div class="glass-subpanel panel-pad hierarchy-stack-16 text-xs">
              <div class="flex-row-between divider-bottom">
                <div>
                  <span class="caption-text font-bold text-muted uppercase">Reference Number(s)</span>
                  <p class="font-mono text-sm font-black text-crimson">${draft.lastBookedReceipt.refs.map(escapeHtml).join(', ')}</p>
                </div>
                ${renderStatusBadge('Pending')}
              </div>

              <div class="grid-2">
                <div>
                  <span class="caption-text font-bold text-muted">Consultation Purpose / Topic</span>
                  <p class="text-sm font-bold text-gray-dark mt-4">${escapeHtml(draft.lastBookedReceipt.topic)}</p>
                </div>
                <div>
                  <span class="caption-text font-bold text-muted">Faculty Advisor</span>
                  <p class="text-sm font-bold text-gray-dark mt-4">${escapeHtml(draft.lastBookedReceipt.facultyName)}</p>
                </div>
              </div>

              <div>
                <span class="caption-text font-bold text-muted">Locked Time Windows:</span>
                <div class="grid-2 mt-8">
                  ${draft.lastBookedReceipt.slots.map(s => `
                    <div class="info-card-white">
                      <div class="font-bold text-maroon">${escapeHtml(s.day)} • ${escapeHtml(s.time)}</div>
                      <div class="caption-text text-gray-soft mt-4">📍 ${escapeHtml(s.room)} (${escapeHtml(s.mode)})</div>
                    </div>
                  `).join('')}
                </div>
              </div>

              <div>
                <span class="caption-text font-bold text-muted">Registered Attendees (${draft.lastBookedReceipt.groupMembers.length}):</span>
                <div class="flex-row-start mt-8">
                  ${draft.lastBookedReceipt.groupMembers.map(m => `
                    <span class="badge-pill badge-rose">👤 ${escapeHtml(m.name)} (${escapeHtml(m.studentNo)})</span>
                  `).join('')}
                </div>
              </div>

              ${draft.lastBookedReceipt.attachedFile ? `
                <div class="info-card-white flex-row-between">
                  <span class="font-bold text-maroon">📎 Attached Document: ${escapeHtml(draft.lastBookedReceipt.attachedFile.name)}</span>
                  <span class="font-mono text-gray-soft">${escapeHtml(draft.lastBookedReceipt.attachedFile.size)}</span>
                </div>
              ` : ''}
            </div>

            <div class="flex-row-start justify-center">
              <button type="button" onclick="navigateTo('appointments')" class="btn btn-maroon btn-lg">View in My Appointments →</button>
              ${draft.lastBookedReceipt.refs[0] ? `<button type="button" onclick="openAppointmentChat('${escapeHtml(draft.lastBookedReceipt.refs[0])}')" class="btn btn-outline btn-lg">💬 Open Pre-Session Chat</button>` : ''}
              <button type="button" onclick="startFreshBookingFlow()" class="btn btn-neutral btn-lg">+ Book Another Consultation</button>
            </div>
          </div>
        ` : `
          <form onsubmit="submitConsultationBooking(event)" class="glass-panel panel-pad hierarchy-stack-16">
            <div class="flex-row-between divider-bottom">
              <div>
                <span class="caption-text font-bold uppercase text-crimson">Step 3: Finalize Consultation &amp; Roster</span>
                <h3 class="text-lg font-extrabold text-maroon">Confirm Agenda, Group Members &amp; Document Upload</h3>
              </div>
              <button type="button" onclick="setBookingStep(2)" class="btn btn-outline">← Change Slots</button>
            </div>

            <div class="info-card-rose hierarchy-stack-16 text-xs">
              <div class="flex-row-between">
                <div>
                  <span class="caption-text text-muted">Faculty Advisor</span>
                  <p class="text-sm font-bold text-maroon">${escapeHtml(selectedFac.name)}</p>
                </div>
                <span class="badge-pill badge-maroon">${selectedSlots.length} Window${selectedSlots.length === 1 ? '' : 's'} Selected</span>
              </div>
              <div class="grid-2 divider-top">
                ${selectedSlots.map(s => `
                  <div class="info-card-white">
                    <div class="font-bold text-maroon">${escapeHtml(s.day)} • ${escapeHtml(s.time)}</div>
                    <div class="caption-text text-gray-soft mt-4">📍 ${escapeHtml(s.room)} (${escapeHtml(s.mode)})</div>
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="hierarchy-tight-8">
              <label for="booking-topic-preset" class="field-label-sm">Consultation Purpose / Category *</label>
              <input id="booking-topic-preset" list="booking-topic-options" type="text" required value="${escapeHtml(draft.topic)}" oninput="APP_STATE.bookingDraft.topic = this.value" placeholder="Select a preset or type your consultation purpose..." class="form-input" />
              <datalist id="booking-topic-options">
                ${CONSULTATION_TOPIC_PRESETS.map(p => `<option value="${escapeHtml(p)}"></option>`).join('')}
              </datalist>
            </div>

            <div class="info-card-white hierarchy-stack-16">
              <div class="flex-row-between">
                <div>
                  <h4 class="text-sm font-extrabold text-maroon">👥 Group / Thesis Team Attendance Roster (Add Members as Needed)</h4>
                  <p class="caption-text text-muted">All attending members must be listed so faculty can sign routing/conforme sheets completely. Click + Add Member to include more than 5 members.</p>
                </div>
                <div class="flex-row-start shrink-0">
                  <span class="badge-pill badge-rose">${draft.groupMembers.length} Member${draft.groupMembers.length === 1 ? '' : 's'}</span>
                  <button type="button" id="add-group-member-btn" onclick="addBookingGroupMember()" class="btn btn-sm btn-maroon">+ Add Member</button>
                </div>
              </div>

              <div class="hierarchy-tight-8">
                ${draft.groupMembers.map((m, idx) => `
                  <div class="grid-member-row">
                    <span class="caption-text font-bold text-maroon">Member #${idx + 1}${idx === 0 ? ' (Lead)' : ''}</span>
                    <input type="text" required value="${escapeHtml(m.name)}" oninput="updateBookingGroupMember(${idx}, 'name', this.value)" placeholder="Full Name" class="form-input form-input-sm" />
                    <input type="text" required value="${escapeHtml(m.studentNo)}" oninput="updateBookingGroupMember(${idx}, 'studentNo', this.value)" placeholder="Student No. (2023-XXXXX-MN-0)" class="form-input form-input-sm font-mono" />
                    ${idx === 0
                      ? `<span class="caption-text font-semibold text-muted member-lead-tag">Lead</span>`
                      : `<button type="button" onclick="removeBookingGroupMember(${idx})" class="btn btn-sm btn-outline-danger member-remove-btn" aria-label="Remove member ${idx + 1}" title="Remove member">✕</button>`}
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="hierarchy-tight-8">
              <span class="field-label-sm">Attach Manuscript, OJT MOA, or Clearance PDF (Optional)</span>
              <label class="file-dropzone">
                <div class="min-w-0">
                  <p id="booking-file-label" class="text-xs font-bold text-maroon truncate">
                    ${draft.attachedFile ? `📎 Attached: ${escapeHtml(draft.attachedFile.name)} (${escapeHtml(draft.attachedFile.size)})` : '📄 Click to upload PDF, DOCX, or Image draft (Max 15 MB)'}
                  </p>
                  <p class="caption-text text-muted mt-4">Allowed: PDF, DOC, DOCX, PNG, JPG, JPEG up to 15 MB.</p>
                </div>
                <span class="btn btn-sm btn-rose shrink-0">Choose File</span>
                <input type="file" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" onchange="handleBookingFileSelect(this)" class="hidden" />
              </label>
            </div>

            <div class="hierarchy-tight-8">
              <label for="booking-notes-input" class="field-label-sm">Preparation Notes (Optional)</label>
              <textarea id="booking-notes-input" rows="2" oninput="APP_STATE.bookingDraft.notes = this.value" placeholder="Specific questions, chapter sections, or document links..." class="form-textarea">${escapeHtml(draft.notes)}</textarea>
            </div>

            <div class="divider-top flex-row-end">
              <button type="button" onclick="setBookingStep(2)" class="btn btn-outline">← Back</button>
              ${renderWinCtaButton({
                id: 'booking-submit-btn',
                type: 'submit',
                defaultLabel: `<span>✓ Confirm &amp; Lock ${selectedSlots.length} Slot${selectedSlots.length === 1 ? '' : 's'}</span>`,
                winLabel: '<span>🏆 Seal &amp; Submit Request!</span>',
                extraClasses: 'btn btn-emerald btn-lg'
              })}
            </div>
          </form>
        `
      ) : ''}
    </div>
  `;
}

async function submitConsultationBooking(e) {
  e.preventDefault();
  const draft = APP_STATE.bookingDraft;
  const fac = APP_STATE.faculty.find(f => f.id === draft.selectedFacultyId);
  const facSlots = fac && Array.isArray(fac.slots) ? fac.slots : [];
  const chosenSlots = fac ? facSlots.filter(s => draft.selectedSlotIds.includes(s.id) && s.status === 'available') : [];

  if (!fac || !chosenSlots.length || chosenSlots.length !== draft.selectedSlotIds.length) {
    showToast('Slots Unavailable', 'Selected consultation slot(s) are no longer available. Please pick again.', 'danger');
    setBookingStep(2);
    return;
  }

  const topic = document.getElementById('booking-topic-preset').value.trim();
  if (!topic) {
    showToast('Purpose Required', 'Please select or type your consultation purpose.', 'warning');
    return;
  }
  const notes = document.getElementById('booking-notes-input').value.trim();

  const groupMembers = draft.groupMembers.map(m => ({
    name: m.name.trim(),
    studentNo: m.studentNo.trim()
  }));
  if (groupMembers.some(m => !m.name || !m.studentNo)) {
    showToast('Incomplete Roster', 'Please provide both Full Name and Student No. for every attending member.', 'warning');
    return;
  }

  if (draft.attachedFile && draft.attachedFile.fileObj) {
    const check = validateUploadFile(draft.attachedFile.fileObj);
    if (!check.valid) {
      showToast('Invalid Attachment', check.error, 'danger');
      return;
    }
  }

  const submitBtn = document.getElementById('booking-submit-btn');
  await runWithActionLock('booking:submit', submitBtn, 'Submitting...', async () => {
    try {
      const formData = new FormData();
      formData.append('facultyId', fac.id);
      formData.append('slotIds', JSON.stringify(chosenSlots.map(s => s.id)));
      formData.append('topic', topic);
      formData.append('notes', notes);
      formData.append('groupMembers', JSON.stringify(groupMembers));
      if (draft.attachedFile && draft.attachedFile.fileObj) {
        formData.append('attachment', draft.attachedFile.fileObj);
      }

      const data = await ApiService.request('/appointments', { method: 'POST', body: formData });
      syncFromServerResponse(data);

      const created = Array.isArray(data.createdAppointments)
        ? data.createdAppointments
        : data.appointment
          ? [data.appointment]
          : [];
      const refs = Array.isArray(data.refs)
        ? data.refs
        : created.map(a => a.id).filter(Boolean);

      draft.lastBookedReceipt = {
        refs,
        facultyName: fac.name,
        topic,
        slots: chosenSlots.map(s => ({ day: s.day, time: s.time, room: s.room, mode: s.mode })),
        groupMembers,
        attachedFile: draft.attachedFile ? { name: draft.attachedFile.name, size: draft.attachedFile.size } : null
      };
      draft.selectedSlotIds = [];
      draft.attachedFile = null;
      draft.notes = '';
      draft.step = 3;

      renderNotifications();
      renderCurrentView();
      showToast('Appointment Submitted!', `${refs.length ? refs.join(', ') : 'Your booking'} locked and awaiting confirmation.`, 'success');
    } catch (err) {
      showToast('Booking Failed', err.message || 'Unable to submit booking.', 'danger');
    }
  });
}

// --- Student Appointments, Reschedule & Cancellation ---
function setStudentAppointmentsTab(tab) {
  APP_STATE.studentAppointmentsFilter.statusTab = tab;
  renderCurrentView();
}

function setStudentAppointmentsSearch(val) {
  APP_STATE.studentAppointmentsFilter.query = val;
  scheduleDebouncedRender();
}

function openStudentRescheduleModal(aptId) {
  const apt = APP_STATE.appointments.find(a => a.id === aptId);
  if (!apt) return;
  const dateOptions = getUpcomingDateOptions(getToday(), 45);
  openModal(`
    <form onsubmit="submitStudentRescheduleRequest(event, '${escapeHtml(apt.id)}')" class="panel-pad hierarchy-stack-16">
      <div class="modal-header">
        <div>
          <span class="caption-text font-bold text-blue uppercase">Student Reschedule Request</span>
          <h3 class="text-lg font-extrabold text-maroon">${escapeHtml(apt.facultyName)} (${escapeHtml(apt.id)})</h3>
        </div>
        <button type="button" onclick="closeModal()" class="modal-close-btn" aria-label="Close modal">✕</button>
      </div>
      <div class="grid-2">
        <div class="hierarchy-tight-8">
          <label for="stu-resched-date" class="field-label-sm">Preferred New Date *</label>
          <select id="stu-resched-date" class="form-select">
            ${dateOptions.map(d => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('')}
          </select>
        </div>
        <div class="hierarchy-tight-8">
          <label for="stu-resched-time" class="field-label-sm">Preferred Time Window *</label>
          <select id="stu-resched-time" class="form-select">
            ${buildTimeSelectOptions(apt.time)}
          </select>
        </div>
      </div>
      <div class="hierarchy-tight-8">
        <label for="stu-resched-mode" class="field-label-sm">Preferred Modality</label>
        <select id="stu-resched-mode" class="form-select">
          <option value="In-Person" ${!String(apt.mode || '').includes('Online') ? 'selected' : ''}>🏫 In-Person</option>
          <option value="Online (PUP Meet)" ${String(apt.mode || '').includes('Online') ? 'selected' : ''}>💻 Online (PUP Meet)</option>
        </select>
      </div>
      <div class="hierarchy-tight-8">
        <label for="stu-resched-reason" class="field-label-sm">Reason for Reschedule Request *</label>
        <textarea id="stu-resched-reason" rows="2" required placeholder="e.g., Conflict with major laboratory exam..." class="form-textarea"></textarea>
      </div>
      <div class="divider-top flex-row-end">
        <button type="button" onclick="closeModal()" class="btn btn-neutral">Cancel</button>
        <button id="stu-resched-submit-btn" type="submit" class="btn btn-blue">Send Reschedule Request</button>
      </div>
    </form>
  `);
}

async function submitStudentRescheduleRequest(e, aptId) {
  e.preventDefault();
  const apt = APP_STATE.appointments.find(a => a.id === aptId);
  if (!apt) return;
  const date = document.getElementById('stu-resched-date').value;
  const time = document.getElementById('stu-resched-time').value;
  const mode = document.getElementById('stu-resched-mode').value;
  const reason = document.getElementById('stu-resched-reason').value.trim();
  if (!reason) {
    showToast('Reason Required', 'Please enter a reason for rescheduling.', 'warning');
    return;
  }

  const btn = document.getElementById('stu-resched-submit-btn');
  await runWithActionLock(`resched:${aptId}`, btn, 'Sending...', async () => {
    try {
      const data = await ApiService.request(`/appointments/${encodeURIComponent(aptId)}/reschedule`, {
        method: 'POST',
        body: JSON.stringify({ date, time, mode, reason })
      });
      syncFromServerResponse(data);
      renderNotifications();
      closeModal();
      renderCurrentView();
      showToast('Reschedule Request Sent', `Your request for ${date} (${time}) was sent to ${apt.facultyName}.`, 'info');
    } catch (err) {
      showToast('Request Failed', err.message || 'Could not send reschedule request.', 'danger');
    }
  });
}

function renderStudentAppointments() {
  const fState = APP_STATE.studentAppointmentsFilter;
  const q = fState.query.trim().toLowerCase();
  const userId = APP_STATE.currentUser.id;
  const allMyApts = APP_STATE.appointments.filter(a => {
    if (a.studentId !== userId) return false;
    return !q ||
      String(a.id || '').toLowerCase().includes(q) ||
      String(a.facultyName || '').toLowerCase().includes(q) ||
      String(a.topic || '').toLowerCase().includes(q) ||
      (Array.isArray(a.groupMembers) && a.groupMembers.some(m => String(m.name || '').toLowerCase().includes(q)));
  });

  const isClosedStatus = (st) => ['Completed', 'No-Show', 'Cancelled', 'Declined'].includes(st);
  const activeApts = allMyApts.filter(a => !isClosedStatus(a.status));
  const completedApts = allMyApts.filter(a => isClosedStatus(a.status));

  const filteredActive = activeApts.filter(a => {
    if (fState.statusTab === 'ALL') return true;
    if (fState.statusTab === 'UPCOMING') return a.status === 'Confirmed' || a.status === 'Reschedule Proposed';
    if (fState.statusTab === 'PENDING') return a.status === 'Pending' || a.status === 'Student Reschedule Requested' || a.status === 'Cancellation Requested';
    return false;
  });

  const filteredCompleted = completedApts.filter(a => {
    if (fState.statusTab === 'ALL') return true;
    if (fState.statusTab === 'COMPLETED') return a.status === 'Completed';
    if (fState.statusTab === 'CANCELLED') return a.status === 'Cancelled' || a.status === 'Declined' || a.status === 'No-Show';
    return false;
  });

  const renderStudentAptCard = (apt, isArchive = false) => {
    const safeMeetUrl =
      apt.status === 'Confirmed' && apt.mode && apt.mode.includes('Online') && apt.meetLink
        ? toSafeExternalUrl(apt.meetLink)
        : '#';
    const joinMeetingBtn =
      safeMeetUrl !== '#'
        ? `<a href="${escapeHtml(safeMeetUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-crimson">🎥 Join Online Meeting ↗</a>`
        : '';
    const rescheduleBtn =
      apt.status === 'Pending' || apt.status === 'Confirmed'
        ? `<button type="button" onclick="openStudentRescheduleModal('${escapeHtml(apt.id)}')" class="btn btn-outline-blue">↻ Request Reschedule</button>`
        : '';
    const cancelBtn =
      apt.status === 'Pending' || apt.status === 'Confirmed'
        ? `<button type="button" onclick="openCancelAppointmentModal('${escapeHtml(apt.id)}')" class="btn btn-outline-danger">Cancel Slot</button>`
        : '';

    return `
      <div class="glass-panel panel-pad hierarchy-stack-16 ${isArchive ? 'border-accent-emerald' : ''}">
        <div class="hierarchy-tight-8">
          <div class="flex-row-between">
            <div class="flex-row-start">
              ${renderStatusBadge(apt.status)}
              ${renderModeBadge(apt.mode)}
              <span class="font-mono text-xs font-bold text-muted">${escapeHtml(apt.id)}</span>
              ${apt.groupMembers && apt.groupMembers.length > 1 ? `<span class="badge-pill badge-gold">👥 Group (${apt.groupMembers.length} Members)</span>` : ''}
            </div>
            <span class="text-xs font-black text-maroon">${escapeHtml(apt.date)} • ${escapeHtml(apt.time)}</span>
          </div>
          <h3 class="text-base font-bold text-gray-dark">${escapeHtml(apt.topic)}</h3>
          <p class="text-sm text-muted">${escapeHtml(apt.facultyName)} • <strong class="text-gray-dark">${escapeHtml(apt.location || 'TBA')}</strong></p>
        </div>

        ${apt.groupMembers && apt.groupMembers.length ? `
          <div class="info-card-white text-xs">
            <span class="caption-text font-bold text-maroon block mb-4">Registered Attendance Roster (${apt.groupMembers.length}):</span>
            <div class="flex-row-start">
              ${apt.groupMembers.map(m => `<span class="badge-pill badge-rose">${escapeHtml(m.name)} (${escapeHtml(m.studentNo)})</span>`).join('')}
            </div>
          </div>
        ` : ''}

        ${apt.advisingSummary ? `
          <div class="alert-emerald-box hierarchy-tight-8">
            <div class="flex-row-between font-extrabold">
              <span class="uppercase">★ Signed Post-Consultation Advising Record</span>
              <span class="font-mono">${escapeHtml(apt.advisingSummary.loggedAt)}</span>
            </div>
            <p class="text-gray-dark"><strong>Takeaways:</strong> ${escapeHtml(apt.advisingSummary.takeaways)}</p>
            <p class="text-gray-mid"><strong>Action Items:</strong> ${escapeHtml(apt.advisingSummary.actionItems)}</p>
          </div>
        ` : ''}

        ${(apt.status === 'Reschedule Proposed' || apt.status === 'Student Reschedule Requested') && apt.proposedSchedule ? `
          <div class="alert-blue-box flex-row-between">
            <div class="hierarchy-tight-8">
              <div><strong>${apt.status === 'Student Reschedule Requested' ? 'Your Requested Schedule:' : 'Faculty Proposed Schedule:'}</strong> ${escapeHtml(apt.proposedSchedule.date)} • ${escapeHtml(apt.proposedSchedule.time)} (${escapeHtml(apt.proposedSchedule.mode)})</div>
              <div><strong>Venue / Link:</strong> ${escapeHtml(apt.proposedSchedule.location || 'TBA')}</div>
              <div><strong>Reason:</strong> “${escapeHtml(apt.proposedSchedule.reason)}”</div>
            </div>
            ${apt.status === 'Reschedule Proposed' ? `
              <div class="flex-row-start shrink-0">
                <button type="button" onclick="respondToReschedule('${escapeHtml(apt.id)}', true, this)" class="btn btn-emerald">✓ Agree &amp; Confirm</button>
                <button type="button" onclick="respondToReschedule('${escapeHtml(apt.id)}', false, this)" class="btn btn-outline-danger">✕ Decline</button>
              </div>
            ` : ''}
          </div>
        ` : ''}

        ${apt.status === 'Cancellation Requested' ? `
          <div class="alert-amber-box">
            <strong>Cancellation request sent to faculty.</strong>
            <p class="mt-4"><strong>Reason:</strong> ${escapeHtml(apt.cancellationReason || 'No reason specified')}</p>
          </div>
        ` : ''}

        <div class="divider-top flex-row-between">
          <button type="button" onclick="openAppointmentChat('${escapeHtml(apt.id)}')" class="btn btn-outline">💬 Consultation Chat &amp; Files</button>
          <div class="flex-row-start">
            ${joinMeetingBtn}
            ${rescheduleBtn}
            <button type="button" onclick="openAppointmentDetailsModal('${escapeHtml(apt.id)}')" class="btn btn-rose">View Reference Slip</button>
            ${cancelBtn}
          </div>
        </div>
      </div>
    `;
  };

  return `
    <div class="hierarchy-group-24">
      <div class="glass-panel panel-pad hierarchy-stack-16">
        <div class="flex-row-between">
          <div>
            <h2 class="text-xl font-extrabold text-maroon">My Consultation Appointments</h2>
            <p class="caption-text text-muted mt-4">Active consultations are separated from your Completed &amp; Signed Archive.</p>
          </div>
          ${renderWinCtaButton({
            defaultLabel: '+ Book Another Session',
            winLabel: '✨ Reserve New Slot!',
            onclick: 'startFreshBookingFlow()',
            extraClasses: 'btn btn-crimson'
          })}
        </div>

        <div class="flex-row-between divider-top">
          <div class="mobile-scroll-row tab-strip">
            ${[
              { id: 'ALL', label: `All (${allMyApts.length})` },
              { id: 'UPCOMING', label: 'Upcoming / Confirmed' },
              { id: 'PENDING', label: 'Pending' },
              { id: 'COMPLETED', label: `Completed & Signed (${completedApts.filter(a => a.status === 'Completed').length})` },
              { id: 'CANCELLED', label: 'Cancelled / No-Show' }
            ].map(tab => `
              <button type="button" onclick="setStudentAppointmentsTab('${tab.id}')" class="tab-btn ${fState.statusTab === tab.id ? 'is-active' : ''}">${escapeHtml(tab.label)}</button>
            `).join('')}
          </div>

          <div class="search-input-wrap w-search-md">
            <input id="stu-apt-search" type="text" value="${escapeHtml(fState.query)}" oninput="setStudentAppointmentsSearch(this.value)" placeholder="Search Ref ID, faculty, topic..." class="search-input" />
            <svg class="search-input-icon" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
          </div>
        </div>
      </div>

      ${allMyApts.length === 0 ? `
        <div class="glass-panel panel-pad text-center hierarchy-tight-8">
          <p class="text-sm font-bold text-maroon">No consultation appointments found</p>
          <p class="caption-text text-muted">${q ? 'Try clearing your search filter.' : 'Book your first faculty consultation to see it listed here.'}</p>
        </div>
      ` : `
        ${(fState.statusTab === 'ALL' || fState.statusTab === 'UPCOMING' || fState.statusTab === 'PENDING') ? `
          <div class="hierarchy-stack-16">
            <div class="flex-row-between">
              <h3 class="text-sm font-extrabold uppercase text-maroon">Active &amp; Upcoming Schedule (${filteredActive.length})</h3>
              <span class="caption-text text-muted">Pending &amp; Confirmed sessions</span>
            </div>
            ${filteredActive.length ? filteredActive.map(apt => renderStudentAptCard(apt, false)).join('') : `
              <div class="glass-panel panel-pad text-center hierarchy-tight-8">
                <p class="text-sm font-bold text-maroon">No active or upcoming consultations in this filter</p>
                <p class="caption-text text-muted">Check your Completed &amp; Signed Archive below or book a new slot.</p>
              </div>
            `}
          </div>
        ` : ''}

        ${(fState.statusTab === 'ALL' || fState.statusTab === 'COMPLETED' || fState.statusTab === 'CANCELLED') ? `
          <details open class="frosted-accordion glass-panel panel-pad">
            <summary class="flex-row-between">
              <div class="flex-row-start">
                <span class="summary-icon summary-icon-green">★</span>
                <div>
                  <h3 class="text-base font-extrabold text-maroon">Completed &amp; Signed Consultations Archive (${filteredCompleted.length})</h3>
                  <p class="caption-text text-muted">Finished sessions, signed advising minutes, and closed consultation records</p>
                </div>
              </div>
              <div class="flex-row-start">
                <span class="badge-pill badge-emerald">✓ Archived &amp; Verified</span>
                <svg class="accordion-chevron icon-md text-maroon" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/></svg>
              </div>
            </summary>
            <div class="mt-16 divider-top hierarchy-stack-16">
              ${filteredCompleted.length ? filteredCompleted.map(apt => renderStudentAptCard(apt, true)).join('') : `
                <div class="empty-state-box caption-text text-muted">No completed or closed consultation records match your current search.</div>
              `}
            </div>
          </details>
        ` : ''}
      `}
    </div>
  `;
}

async function respondToReschedule(aptId, accept, btnEl) {
  const apt = APP_STATE.appointments.find(a => a.id === aptId);
  if (!apt || !apt.proposedSchedule) return;

  await runWithActionLock(`resched-resp:${aptId}`, btnEl, accept ? 'Confirming...' : 'Updating...', async () => {
    try {
      const data = await ApiService.request(`/appointments/${encodeURIComponent(aptId)}/reschedule-response`, {
        method: 'PATCH',
        body: JSON.stringify({ accept: Boolean(accept) })
      });
      syncFromServerResponse(data);
      renderNotifications();
      renderCurrentView();
      if (accept) {
        showToast('Schedule Confirmed!', `You agreed to the updated schedule for ${apt.id}.`, 'success');
      } else {
        showToast('Proposal Declined', `Response recorded for ${apt.id}.`, 'warning');
      }
    } catch (err) {
      showToast('Update Failed', err.message || 'Unable to respond to reschedule proposal.', 'danger');
    }
  });
}

function openCancelAppointmentModal(aptId) {
  const apt = APP_STATE.appointments.find(a => a.id === aptId);
  if (!apt || !['Pending', 'Confirmed'].includes(apt.status)) return;
  openModal(`
    <form onsubmit="submitStudentCancellationRequest(event, '${escapeHtml(apt.id)}')" class="panel-pad hierarchy-stack-16">
      <div class="modal-header">
        <h3 class="text-lg font-extrabold text-maroon">Request Appointment Cancellation</h3>
        <button type="button" onclick="closeModal()" class="modal-close-btn" aria-label="Close modal">✕</button>
      </div>
      <p class="text-sm text-gray-mid">Request cancellation of <strong>${escapeHtml(apt.id)}</strong> with <strong>${escapeHtml(apt.facultyName)}</strong> on <strong>${escapeHtml(apt.date)} (${escapeHtml(apt.time)})</strong>.</p>
      <div class="hierarchy-tight-8">
        <label for="student-cancellation-reason" class="field-label-sm">Reason for cancellation *</label>
        <textarea id="student-cancellation-reason" rows="3" required maxlength="500" placeholder="Briefly explain why you need to cancel..." class="form-textarea"></textarea>
      </div>
      <p class="caption-text text-muted">The appointment and time slot stay active until your faculty advisor reviews the request.</p>
      <div class="divider-top flex-row-end">
        <button type="button" onclick="closeModal()" class="btn btn-neutral">Keep Appointment</button>
        <button id="cancel-req-submit-btn" type="submit" class="btn btn-danger">Send Cancellation Request</button>
      </div>
    </form>
  `);
}

async function submitStudentCancellationRequest(e, aptId) {
  e.preventDefault();
  const apt = APP_STATE.appointments.find(a => a.id === aptId);
  if (!apt || !['Pending', 'Confirmed'].includes(apt.status)) {
    closeModal();
    return;
  }
  const reason = document.getElementById('student-cancellation-reason').value.trim();
  if (!reason) {
    showToast('Reason Required', 'Please provide a cancellation reason.', 'warning');
    return;
  }

  const btn = document.getElementById('cancel-req-submit-btn');
  await runWithActionLock(`cancel-req:${aptId}`, btn, 'Sending...', async () => {
    try {
      const data = await ApiService.request(`/appointments/${encodeURIComponent(aptId)}/cancel-request`, {
        method: 'POST',
        body: JSON.stringify({ reason })
      });
      syncFromServerResponse(data);
      renderNotifications();
      closeModal();
      renderCurrentView();
      showToast('Cancellation Request Sent', `${apt.id} remains scheduled until ${apt.facultyName} reviews your request.`, 'info');
    } catch (err) {
      showToast('Request Failed', err.message || 'Could not submit cancellation request.', 'danger');
    }
  });
}

async function reviewCancellationRequest(aptId, approve, btnEl) {
  const apt = APP_STATE.appointments.find(a => a.id === aptId);
  if (!apt || apt.status !== 'Cancellation Requested') return;

  await runWithActionLock(`cancel-rev:${aptId}`, btnEl, 'Saving...', async () => {
    try {
      const data = await ApiService.request(`/appointments/${encodeURIComponent(aptId)}/cancel-review`, {
        method: 'PATCH',
        body: JSON.stringify({ approve: Boolean(approve) })
      });
      syncFromServerResponse(data);
      renderNotifications();
      renderCurrentView();
      showToast(
        `Cancellation Request ${approve ? 'Approved' : 'Declined'}`,
        approve ? `${apt.id} was cancelled.` : `${apt.id} remains scheduled.`,
        approve ? 'success' : 'info'
      );
    } catch (err) {
      showToast('Review Failed', err.message || 'Unable to process cancellation review.', 'danger');
    }
  });
}

function openAppointmentDetailsModal(aptId) {
  const apt = APP_STATE.appointments.find(a => a.id === aptId);
  if (!apt) return;
  openModal(`
    <div class="panel-pad hierarchy-stack-16">
      <div class="modal-header">
        <div class="flex-row-start">
          <div class="avatar-square-sm">
            <img src="assets/sintalaan-logo.jpg" alt="Sintalaan Logo" class="sintalaan-logo-img" />
          </div>
          <div>
            <span class="font-mono text-xs font-bold text-crimson">${escapeHtml(apt.id)}</span>
            <h3 class="text-lg font-extrabold text-maroon">Official Consultation Slip</h3>
          </div>
        </div>
        <button type="button" onclick="closeModal()" class="modal-close-btn" aria-label="Close modal">✕</button>
      </div>
      <div class="hierarchy-tight-8 text-sm">
        <div class="flex-row-between"><span class="text-muted">Status:</span><span>${renderStatusBadge(apt.status)}</span></div>
        <div class="flex-row-between"><span class="text-muted">Lead Student:</span><strong class="text-gray-dark">${escapeHtml(apt.studentName)} (${escapeHtml(apt.studentSection || 'PUP')})</strong></div>
        <div class="flex-row-between"><span class="text-muted">Faculty Advisor:</span><strong class="text-gray-dark">${escapeHtml(apt.facultyName)}</strong></div>
        <div class="flex-row-between"><span class="text-muted">Schedule:</span><strong class="text-maroon">${escapeHtml(apt.date)} • ${escapeHtml(apt.time)}</strong></div>
        <div class="flex-row-between"><span class="text-muted">Modality:</span><span>${renderModeBadge(apt.mode)}</span></div>
        <div class="info-card-gray">
          <span class="caption-text font-bold text-muted block">Venue / PUP Meet Link</span>
          <span class="font-mono text-xs text-gray-dark break-all">${escapeHtml(apt.location || 'TBA')}</span>
        </div>
        ${apt.groupMembers && apt.groupMembers.length ? `
          <div class="info-card-rose">
            <span class="caption-text font-bold text-maroon block mb-4">Attendance Roster (${apt.groupMembers.length})</span>
            <ul class="ol-list">
              ${apt.groupMembers.map(m => `<li><strong>${escapeHtml(m.name)}</strong> — <span class="font-mono">${escapeHtml(m.studentNo)}</span></li>`).join('')}
            </ul>
          </div>
        ` : ''}
        ${apt.advisingSummary ? `
          <div class="alert-emerald-box">
            <span class="caption-text font-extrabold block">Post-Consultation Advising Minutes (${escapeHtml(apt.advisingSummary.loggedAt)})</span>
            <p class="mt-4"><strong>Takeaways:</strong> ${escapeHtml(apt.advisingSummary.takeaways)}</p>
            <p class="mt-4"><strong>Action Items:</strong> ${escapeHtml(apt.advisingSummary.actionItems)}</p>
          </div>
        ` : ''}
      </div>
      <div class="divider-top flex-row-end">
        <button type="button" onclick="closeModal(); openAppointmentChat('${escapeHtml(apt.id)}')" class="btn btn-rose">Open Chat</button>
        <button type="button" onclick="closeModal()" class="btn btn-maroon">Close</button>
      </div>
    </div>
  `);
}

// =============================================================================
// 9B. PROFESSOR PORTAL VIEWS & API ACTIONS
// =============================================================================
function getActiveProfessorProfile() {
  const user = APP_STATE.currentUser;
  if (!user) return { id: '', name: '', office: 'TBA', meetLink: '', slots: [] };
  const found = APP_STATE.faculty.find(f => f.id === user.facultyId || f.id === user.id || (user.email && f.email === user.email));
  if (found) {
    return { ...found, slots: Array.isArray(found.slots) ? found.slots : [] };
  }
  return {
    id: user.facultyId || user.id || '',
    name: user.name || 'Faculty Advisor',
    office: user.office || 'Faculty Office',
    meetLink: user.meetLink || '',
    slots: Array.isArray(user.slots) ? user.slots : []
  };
}

function renderProfessorDashboard() {
  const prof = getActiveProfessorProfile();
  const myApts = APP_STATE.appointments.filter(a => a.facultyId === prof.id && !['Cancelled', 'Declined', 'Completed', 'No-Show'].includes(a.status));
  const pendingApts = myApts.filter(a => ['Pending', 'Student Reschedule Requested', 'Cancellation Requested'].includes(a.status));
  const confirmedApts = myApts.filter(a => a.status === 'Confirmed');
  const openSlots = prof.slots.filter(s => s.status === 'available').length;

  return `
    <div class="hierarchy-section-32">
      <section class="pup-hero-gradient dashboard-welcome">
        <div class="dashboard-welcome-inner">
          <div class="hierarchy-stack-16">
            <span class="badge-pill badge-gold">★ Faculty Base of Operations • ${escapeHtml(prof.office)}</span>
            <div class="hierarchy-tight-8">
              <h2>Welcome, ${escapeHtml(APP_STATE.currentUser.name)}</h2>
              <p class="text-sm text-rose-light">
                Review incoming student consultation requests, log post-session attendance &amp; advising minutes, and manage recurring office hours.
              </p>
            </div>
            <div class="flex-row-start pt-4">
              ${renderWinCtaButton({
                defaultLabel: '<span>🗓 Open Consultation Calendar</span>',
                winLabel: '<span>⚡ Manage Live Schedule!</span>',
                onclick: "navigateTo('calendar')",
                extraClasses: 'btn btn-crimson btn-lg'
              })}
              <button type="button" onclick="navigateTo('availability')" class="btn btn-hero-glass btn-lg">+ Publish Weekly Slots</button>
            </div>
          </div>
        </div>
      </section>

      <section class="grid-3">
        <div class="glass-panel glass-hover-lift panel-pad hierarchy-tight-8">
          <span class="caption-text font-bold uppercase text-muted">Pending Approval</span>
          <div class="text-3xl font-black text-amber">${pendingApts.length}</div>
          <p class="caption-text text-muted">Requests &amp; student reschedules</p>
        </div>
        <div class="glass-panel glass-hover-lift panel-pad hierarchy-tight-8">
          <span class="caption-text font-bold uppercase text-muted">Confirmed Consultations</span>
          <div class="text-3xl font-black text-emerald">${confirmedApts.length}</div>
          <p class="caption-text text-muted">Ready for attendance &amp; advising log</p>
        </div>
        <div class="glass-panel glass-hover-lift panel-pad hierarchy-tight-8">
          <span class="caption-text font-bold uppercase text-muted">Open Office Slots</span>
          <div class="text-3xl font-black text-maroon">${openSlots}</div>
          <p class="caption-text text-muted">Available for student booking</p>
        </div>
      </section>

      <section class="glass-panel panel-pad hierarchy-stack-16">
        <div class="flex-row-between divider-bottom">
          <div>
            <h3 class="text-lg font-extrabold text-maroon">Active Consultation Queue</h3>
            <p class="caption-text text-muted">Confirm requests, approve student reschedules, or close out completed sessions</p>
          </div>
          <button type="button" onclick="navigateTo('requests')" class="link-btn">Full Queue &amp; Archive →</button>
        </div>
        ${renderProfessorQueueList(myApts)}
      </section>
    </div>
  `;
}

function setProfessorRequestsTab(tab) {
  APP_STATE.professorRequestsFilter.statusTab = tab;
  renderCurrentView();
}

function setProfessorRequestsSearch(val) {
  APP_STATE.professorRequestsFilter.query = val;
  scheduleDebouncedRender();
}

function renderProfessorRequests() {
  const prof = getActiveProfessorProfile();
  const fState = APP_STATE.professorRequestsFilter;
  const q = fState.query.trim().toLowerCase();
  const allProfApts = APP_STATE.appointments.filter(a => {
    if (a.facultyId !== prof.id) return false;
    return !q ||
      String(a.id || '').toLowerCase().includes(q) ||
      String(a.studentName || '').toLowerCase().includes(q) ||
      String(a.topic || '').toLowerCase().includes(q) ||
      (Array.isArray(a.groupMembers) && a.groupMembers.some(m => String(m.name || '').toLowerCase().includes(q)));
  });

  const isClosedStatus = (st) => ['Completed', 'No-Show', 'Cancelled', 'Declined'].includes(st);
  const activeQueue = allProfApts.filter(a => !isClosedStatus(a.status));
  const completedArchive = allProfApts.filter(a => isClosedStatus(a.status));

  const filteredActive = activeQueue.filter(a => {
    if (fState.statusTab === 'ALL') return true;
    if (fState.statusTab === 'PENDING') return ['Pending', 'Student Reschedule Requested', 'Reschedule Proposed', 'Cancellation Requested'].includes(a.status);
    if (fState.statusTab === 'UPCOMING') return a.status === 'Confirmed';
    return false;
  });

  const filteredCompleted = completedArchive.filter(a => {
    if (fState.statusTab === 'ALL') return true;
    if (fState.statusTab === 'COMPLETED') return a.status === 'Completed';
    if (fState.statusTab === 'CANCELLED') return a.status === 'Cancelled' || a.status === 'Declined' || a.status === 'No-Show';
    return false;
  });

  return `
    <div class="hierarchy-group-24">
      <div class="glass-panel panel-pad hierarchy-stack-16">
        <div class="flex-row-between">
          <div>
            <h2 class="text-xl font-extrabold text-maroon">Consultation Requests &amp; Signed Advising Archive</h2>
            <p class="caption-text text-muted mt-4">Active student requests are kept separate from finished &amp; signed sessions.</p>
          </div>
          <div class="search-input-wrap w-search-md">
            <input id="prof-req-search" type="text" value="${escapeHtml(fState.query)}" oninput="setProfessorRequestsSearch(this.value)" placeholder="Search student, Ref ID, group member..." class="search-input" />
            <svg class="search-input-icon" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
          </div>
        </div>

        <div class="mobile-scroll-row tab-strip">
          ${[
            { id: 'ALL', label: `All (${allProfApts.length})` },
            { id: 'PENDING', label: 'Pending & Reschedules' },
            { id: 'UPCOMING', label: 'Confirmed' },
            { id: 'COMPLETED', label: `Completed & Signed (${completedArchive.filter(a => a.status === 'Completed').length})` },
            { id: 'CANCELLED', label: 'Cancelled / No-Show' }
          ].map(tab => `
            <button type="button" onclick="setProfessorRequestsTab('${tab.id}')" class="tab-btn ${fState.statusTab === tab.id ? 'is-active' : ''}">${escapeHtml(tab.label)}</button>
          `).join('')}
        </div>
      </div>

      ${allProfApts.length === 0 ? `
        <div class="glass-panel panel-pad text-center hierarchy-tight-8">
          <p class="text-sm font-bold text-maroon">No consultation requests found</p>
          <p class="caption-text text-muted">${q ? 'Try clearing your search filter.' : 'Incoming student consultation requests will appear here.'}</p>
        </div>
      ` : `
        ${(fState.statusTab === 'ALL' || fState.statusTab === 'PENDING' || fState.statusTab === 'UPCOMING') ? `
          <div class="glass-panel panel-pad hierarchy-stack-16">
            <div class="flex-row-between divider-bottom">
              <h3 class="text-base font-extrabold text-maroon">Active Consultation Queue (${filteredActive.length})</h3>
              <span class="caption-text text-muted">Awaiting confirmation or session completion</span>
            </div>
            ${filteredActive.length ? renderProfessorQueueList(filteredActive) : `
              <div class="empty-state-box text-sm font-bold text-maroon">No active consultation requests in this filter</div>
            `}
          </div>
        ` : ''}

        ${(fState.statusTab === 'ALL' || fState.statusTab === 'COMPLETED' || fState.statusTab === 'CANCELLED') ? `
          <details open class="frosted-accordion glass-panel panel-pad">
            <summary class="flex-row-between">
              <div class="flex-row-start">
                <span class="summary-icon summary-icon-green">★</span>
                <div>
                  <h3 class="text-base font-extrabold text-maroon">Completed &amp; Signed Consultations Archive (${filteredCompleted.length})</h3>
                  <p class="caption-text text-muted">Closed appointments with logged advising minutes</p>
                </div>
              </div>
              <svg class="accordion-chevron icon-md text-maroon" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/></svg>
            </summary>
            <div class="mt-16 divider-top">
              ${filteredCompleted.length ? renderProfessorQueueList(filteredCompleted) : `<div class="empty-state-box caption-text text-muted">No completed or archived sessions match your search filter.</div>`}
            </div>
          </details>
        ` : ''}
      `}
    </div>
  `;
}

function renderProfessorQueueList(list) {
  if (!list.length) {
    return `<div class="empty-state-box text-sm text-muted">No consultation requests found.</div>`;
  }
  return `
    <div class="hierarchy-stack-16">
      ${list.map(apt => `
        <div class="glass-subpanel glass-hover-lift panel-pad-sm hierarchy-stack-16 ${apt.status === 'Completed' ? 'border-accent-emerald' : ''}">
          <div class="hierarchy-tight-8">
            <div class="flex-row-between">
              <div class="flex-row-start">
                ${renderStatusBadge(apt.status)}
                ${renderModeBadge(apt.mode)}
                <span class="font-mono text-xs text-muted">${escapeHtml(apt.id)}</span>
                ${apt.groupMembers && apt.groupMembers.length > 1 ? `<span class="badge-pill badge-gold">👥 Group (${apt.groupMembers.length} Students)</span>` : ''}
              </div>
              <span class="text-xs font-extrabold text-maroon">${escapeHtml(apt.date)} • ${escapeHtml(apt.time)}</span>
            </div>
            <h4 class="text-base font-bold text-gray-dark">${escapeHtml(apt.studentName)} <span class="caption-text text-muted">(${escapeHtml(apt.studentSection || 'PUP')})</span></h4>
            <p class="text-sm text-gray-dark"><strong>Topic:</strong> ${escapeHtml(apt.topic)}</p>
            <p class="caption-text text-muted">📍 ${escapeHtml(apt.location || 'TBA')} • Notes: ${escapeHtml(apt.notes || 'None')}</p>
          </div>

          ${apt.groupMembers && apt.groupMembers.length ? `
            <div class="info-card-white text-xs">
              <span class="caption-text font-bold text-maroon block mb-4">Registered Student Roster (${apt.groupMembers.length}):</span>
              <div class="flex-row-start">
                ${apt.groupMembers.map(m => `<span class="badge-pill badge-rose">${escapeHtml(m.name)} (${escapeHtml(m.studentNo)})</span>`).join('')}
              </div>
            </div>
          ` : ''}

          ${apt.status === 'Cancellation Requested' ? `
            <div class="alert-amber-box flex-row-between">
              <div>
                <strong>Student Cancellation Request</strong>
                <p class="mt-4"><strong>Reason:</strong> ${escapeHtml(apt.cancellationReason || 'No reason provided')}</p>
              </div>
              <div class="flex-row-start shrink-0">
                <button type="button" onclick="reviewCancellationRequest('${escapeHtml(apt.id)}', true, this)" class="btn btn-danger">Approve cancellation</button>
                <button type="button" onclick="reviewCancellationRequest('${escapeHtml(apt.id)}', false, this)" class="btn btn-outline">Keep appointment</button>
              </div>
            </div>
          ` : ''}

          ${apt.status === 'Student Reschedule Requested' && apt.proposedSchedule ? `
            <div class="alert-amber-box flex-row-between">
              <div>
                <strong>Student Requested Reschedule:</strong> ${escapeHtml(apt.proposedSchedule.date)} • ${escapeHtml(apt.proposedSchedule.time)} (${escapeHtml(apt.proposedSchedule.mode)})<br/>
                <strong>Reason:</strong> “${escapeHtml(apt.proposedSchedule.reason)}”
              </div>
              <div class="flex-row-start shrink-0">
                <button type="button" onclick="approveStudentReschedule('${escapeHtml(apt.id)}', true, this)" class="btn btn-emerald">✓ Approve New Time</button>
                <button type="button" onclick="approveStudentReschedule('${escapeHtml(apt.id)}', false, this)" class="btn btn-outline-danger">✕ Keep Original</button>
              </div>
            </div>
          ` : ''}

          ${apt.advisingSummary ? `
            <div class="alert-emerald-box hierarchy-tight-8">
              <div class="flex-row-between font-bold">
                <span>★ Signed Post-Consultation Advising Record</span>
                <span class="font-mono">${escapeHtml(apt.advisingSummary.loggedAt)}</span>
              </div>
              <p><strong>Takeaways:</strong> ${escapeHtml(apt.advisingSummary.takeaways)}</p>
              <p><strong>Action Items:</strong> ${escapeHtml(apt.advisingSummary.actionItems)}</p>
            </div>
          ` : ''}

          <div class="divider-top flex-row-between">
            <button type="button" onclick="openAppointmentChat('${escapeHtml(apt.id)}')" class="btn btn-outline">💬 Message &amp; Files</button>
            <div class="flex-row-start">
              ${apt.status === 'Pending' ? `
                <button type="button" onclick="professorDecision('${escapeHtml(apt.id)}', 'Confirmed', this)" class="btn btn-emerald">✓ Confirm Schedule</button>
                <button type="button" onclick="openProposeRescheduleModal('${escapeHtml(apt.id)}')" class="btn btn-outline-blue">↻ Propose Reschedule</button>
                <button type="button" onclick="professorDecision('${escapeHtml(apt.id)}', 'Declined', this)" class="btn btn-outline-danger">✕ Decline</button>
              ` : ''}
              ${apt.status === 'Confirmed' ? `
                <button type="button" onclick="openPostSessionCompletionModal('${escapeHtml(apt.id)}')" class="btn btn-maroon">★ Complete &amp; Log Advising Minutes</button>
                <button type="button" onclick="openProposeRescheduleModal('${escapeHtml(apt.id)}')" class="btn btn-outline">↻ Reschedule</button>
              ` : ''}
            </div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

async function approveStudentReschedule(aptId, approve, btnEl) {
  const apt = APP_STATE.appointments.find(a => a.id === aptId);
  if (!apt || !apt.proposedSchedule) return;

  await runWithActionLock(`prof-resched:${aptId}`, btnEl, 'Saving...', async () => {
    try {
      const data = await ApiService.request(`/appointments/${encodeURIComponent(aptId)}/reschedule-response`, {
        method: 'PATCH',
        body: JSON.stringify({ accept: Boolean(approve) })
      });
      syncFromServerResponse(data);
      renderNotifications();
      renderCurrentView();
      showToast(
        approve ? 'Student Reschedule Approved' : 'Original Schedule Retained',
        approve ? `${apt.id} schedule updated.` : `${apt.id} kept on original schedule.`,
        approve ? 'success' : 'info'
      );
    } catch (err) {
      showToast('Update Failed', err.message || 'Could not process student reschedule request.', 'danger');
    }
  });
}

function openPostSessionCompletionModal(aptId) {
  const apt = APP_STATE.appointments.find(a => a.id === aptId);
  if (!apt) return;
  openModal(`
    <form onsubmit="submitPostSessionCompletion(event, '${escapeHtml(apt.id)}')" class="panel-pad hierarchy-stack-16">
      <div class="modal-header">
        <div>
          <span class="caption-text font-bold text-crimson uppercase">Post-Consultation Lifecycle</span>
          <h3 class="text-lg font-extrabold text-maroon">Attendance &amp; Advising Summary (${escapeHtml(apt.id)})</h3>
        </div>
        <button type="button" onclick="closeModal()" class="modal-close-btn" aria-label="Close modal">✕</button>
      </div>
      <div class="hierarchy-tight-8">
        <label for="post-session-status" class="field-label-sm">Session Attendance Outcome *</label>
        <select id="post-session-status" class="form-select font-bold">
          <option value="Completed">★ Completed (All Registered Students Attended)</option>
          <option value="No-Show">⚠ No-Show (Student / Group Did Not Attend)</option>
        </select>
      </div>
      <div class="hierarchy-tight-8">
        <label for="post-session-takeaways" class="field-label-sm">Key Takeaways &amp; Signed Sheet Verification *</label>
        <textarea id="post-session-takeaways" rows="3" required placeholder="e.g., Reviewed Chapter 3 methodology; verified all group members present..." class="form-textarea"></textarea>
      </div>
      <div class="hierarchy-tight-8">
        <label for="post-session-actions" class="field-label-sm">Next Action Items / Deadlines *</label>
        <input id="post-session-actions" type="text" required placeholder="e.g., Submit revised manuscript PDF" class="form-input" />
      </div>
      <div class="divider-top flex-row-end">
        <button type="button" onclick="closeModal()" class="btn btn-neutral">Cancel</button>
        <button id="post-session-submit-btn" type="submit" class="btn btn-emerald">✓ Save Official Advising Record</button>
      </div>
    </form>
  `);
}

async function submitPostSessionCompletion(e, aptId) {
  e.preventDefault();
  const apt = APP_STATE.appointments.find(a => a.id === aptId);
  if (!apt) return;
  const status = document.getElementById('post-session-status').value;
  const takeaways = document.getElementById('post-session-takeaways').value.trim();
  const actionItems = document.getElementById('post-session-actions').value.trim();
  if (!takeaways || !actionItems) {
    showToast('Details Required', 'Please fill in takeaways and next action items.', 'warning');
    return;
  }

  const btn = document.getElementById('post-session-submit-btn');
  await runWithActionLock(`complete:${aptId}`, btn, 'Saving...', async () => {
    try {
      const data = await ApiService.request(`/appointments/${encodeURIComponent(aptId)}/complete`, {
        method: 'POST',
        body: JSON.stringify({ status, takeaways, actionItems })
      });
      syncFromServerResponse(data);
      renderNotifications();
      closeModal();
      renderCurrentView();
      showToast(`Session Marked ${status}`, `Official advising summary recorded for ${apt.id}.`, 'success');
    } catch (err) {
      showToast('Completion Failed', err.message || 'Unable to log session completion.', 'danger');
    }
  });
}

async function professorDecision(aptId, decision, btnEl) {
  const apt = APP_STATE.appointments.find(a => a.id === aptId);
  if (!apt) return;
  await runWithActionLock(`decision:${aptId}`, btnEl, 'Updating...', async () => {
    try {
      const data = await ApiService.request(`/appointments/${encodeURIComponent(aptId)}/decision`, {
        method: 'PATCH',
        body: JSON.stringify({ decision })
      });
      syncFromServerResponse(data);
      renderNotifications();
      renderCurrentView();
      showToast(`Request ${decision}`, `${apt.id} for ${apt.studentName} is now ${decision}.`, decision === 'Confirmed' ? 'success' : 'warning');
    } catch (err) {
      showToast('Decision Failed', err.message || 'Unable to update consultation request.', 'danger');
    }
  });
}

// --- Professor Calendar & Slot Management ---
function setProfessorCalendarViewType(viewType) {
  APP_STATE.professorCalendar.viewType = viewType;
  renderCurrentView();
}

function setProfessorCalendarMonthYear(year, month) {
  APP_STATE.professorCalendar.year = Number(year);
  APP_STATE.professorCalendar.month = Number(month);
  renderCurrentView();
}

function navigateProfessorCalendar(dir) {
  const cal = APP_STATE.professorCalendar;
  const today = getToday();
  if (cal.viewType === 'month') {
    if (dir === 0) {
      cal.year = today.getFullYear();
      cal.month = today.getMonth();
    } else {
      const dt = new Date(cal.year, cal.month + dir, 1);
      cal.year = dt.getFullYear();
      cal.month = dt.getMonth();
    }
  } else {
    cal.weekOffset = dir === 0 ? 0 : Math.max(0, cal.weekOffset + dir);
  }
  renderCurrentView();
}

function setProfessorCalendarDay(dayKey) {
  APP_STATE.professorCalendar.selectedDayKey = dayKey;
  renderCurrentView();
}

function setProfessorCalendarFilter(mode) {
  APP_STATE.professorCalendar.filterMode = mode;
  renderCurrentView();
}

function getProfessorWeekDays(offset = 0) {
  const today = getToday();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset * 7);
  const days = [];
  for (let i = 0; i < 6; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    days.push({
      key: formatDateKey(d),
      shortDay: WEEKDAY_NAMES_SHORT[d.getDay()].toUpperCase(),
      dateNum: String(d.getDate()).padStart(2, '0'),
      month: MONTH_NAMES_SHORT[d.getMonth()]
    });
  }
  return { label: `${days[0].month} ${days[0].dateNum} – ${days[5].month} ${days[5].dateNum}, ${start.getFullYear()}`, days };
}

function openCalendarQuickAddModal(defaultDay = null) {
  const today = getToday();
  const targetDay = defaultDay || APP_STATE.professorCalendar.selectedDayKey || formatDateKey(today);
  const prof = getActiveProfessorProfile();
  const dateOptions = getUpcomingDateOptions(today, 60);
  if (!dateOptions.includes(targetDay)) dateOptions.unshift(targetDay);

  openModal(`
    <form onsubmit="submitCalendarQuickSlot(event)" class="panel-pad hierarchy-stack-16">
      <div class="modal-header">
        <div>
          <span class="caption-text font-bold text-crimson uppercase">Calendar Multi-Slot Publish</span>
          <h3 class="text-lg font-extrabold text-maroon">Add Consultation Windows</h3>
        </div>
        <button type="button" onclick="closeModal()" class="modal-close-btn" aria-label="Close modal">✕</button>
      </div>
      <div class="grid-3">
        <div class="hierarchy-tight-8">
          <label for="cal-quick-day" class="field-label-sm">Start Date</label>
          <select id="cal-quick-day" class="form-select">
            ${dateOptions.map(d => `<option value="${escapeHtml(d)}" ${d === targetDay ? 'selected' : ''}>${escapeHtml(d)}</option>`).join('')}
          </select>
        </div>
        <div class="hierarchy-tight-8">
          <label for="cal-quick-mode" class="field-label-sm">Modality</label>
          <select id="cal-quick-mode" class="form-select">
            <option value="In-Person">🏫 In-Person</option>
            <option value="Online (PUP Meet)">💻 Online (PUP Meet)</option>
          </select>
        </div>
        <div class="hierarchy-tight-8">
          <label for="cal-quick-location" class="field-label-sm">Editable Room / Link *</label>
          <input id="cal-quick-location" type="text" required value="${escapeHtml(prof.office)}" class="form-input" />
        </div>
        <div class="hierarchy-tight-8">
          <label for="cal-quick-max-daily" class="field-label-sm">Max Meetings Per Day</label>
          <input id="cal-quick-max-daily" type="number" min="1" max="20" value="${escapeHtml(prof.maxMeetingsPerDay || 5)}" class="form-input" />
        </div>
      </div>

      <div class="repeat-weekly-box hierarchy-tight-8">
        <label class="flex-row-between">
          <span class="text-xs font-bold text-maroon">🔁 Repeat Weekly Until End of Semester</span>
          <input id="cal-quick-repeat-toggle" type="checkbox" onchange="toggleRepeatWeeklyOptions('cal-quick')" />
        </label>
        <div id="cal-quick-repeat-panel" class="hidden divider-top hierarchy-tight-8">
          <div class="flex-row-start">
            ${[{ idx: 1, lbl: 'Mon' }, { idx: 2, lbl: 'Tue' }, { idx: 3, lbl: 'Wed' }, { idx: 4, lbl: 'Thu' }, { idx: 5, lbl: 'Fri' }, { idx: 6, lbl: 'Sat' }].map(w => `
              <label class="weekday-chip">
                <input type="checkbox" name="cal-quick-weekdays" value="${w.idx}" ${w.idx === 1 || w.idx === 3 ? 'checked' : ''} />
                <span>${w.lbl}</span>
              </label>
            `).join('')}
          </div>
          <div class="flex-row-start">
            <label for="cal-quick-repeat-until" class="caption-text font-bold text-gray-mid">End of Semester Date:</label>
            <input id="cal-quick-repeat-until" type="date" value="${getDefaultSemesterEndDate()}" class="form-input form-input-sm" />
          </div>
        </div>
      </div>

      <div class="hierarchy-tight-8">
        <span class="field-label-sm">Time Windows (Multi-Select) *</span>
        ${buildMultiTimeChecklist('cal-quick', ['02:00 PM - 02:30 PM', '02:30 PM - 03:00 PM'])}
      </div>

      <div class="divider-top flex-row-end">
        <button type="button" onclick="closeModal()" class="btn btn-neutral">Cancel</button>
        <button id="cal-quick-submit-btn" type="submit" class="btn btn-crimson">+ Publish Selected Windows</button>
      </div>
    </form>
  `);
}

function toggleRepeatWeeklyOptions(prefix) {
  const toggle = document.getElementById(`${prefix}-repeat-toggle`);
  const panel = document.getElementById(`${prefix}-repeat-panel`);
  if (toggle && panel) panel.classList.toggle('hidden', !toggle.checked);
}

function generateTargetDatesForSlotCreation(prefix, singleDayStr) {
  const toggle = document.getElementById(`${prefix}-repeat-toggle`);
  if (!toggle || !toggle.checked) return [singleDayStr];
  const weekdayInputs = Array.from(document.querySelectorAll(`input[name="${prefix}-weekdays"]:checked`)).map(cb => Number(cb.value));
  const untilInput = document.getElementById(`${prefix}-repeat-until`);
  const startDt = parseDateKey(singleDayStr);
  const fallbackEnd = new Date(getDefaultSemesterEndDate() + 'T23:59:59');
  const endDt = untilInput && untilInput.value ? new Date(untilInput.value + 'T23:59:59') : fallbackEnd;
  if (!weekdayInputs.length) return [singleDayStr];
  const dates = [];
  const cursor = new Date(startDt);
  let guard = 0;
  while (cursor <= endDt && guard < 180) {
    if (weekdayInputs.includes(cursor.getDay())) dates.push(formatDateKey(cursor));
    cursor.setDate(cursor.getDate() + 1);
    guard++;
  }
  return dates.length ? dates : [singleDayStr];
}

async function submitCalendarQuickSlot(e) {
  e.preventDefault();
  const prof = getActiveProfessorProfile();
  const day = document.getElementById('cal-quick-day').value;
  const selectedTimes = getSelectedTimesFromChecklist('cal-quick');
  const mode = document.getElementById('cal-quick-mode').value;
  const room = document.getElementById('cal-quick-location').value.trim() || (mode.includes('Online') ? prof.meetLink : prof.office);
  const maxDailyInput = document.getElementById('cal-quick-max-daily');
  const maxMeetingsPerDay = maxDailyInput ? (parseInt(maxDailyInput.value, 10) || 5) : 5;
  if (!selectedTimes.length) {
    showToast('Select Time Window(s)', 'Please check at least one 30-minute time window.', 'warning');
    return;
  }
  const targetDates = generateTargetDatesForSlotCreation('cal-quick', day);
  const btn = document.getElementById('cal-quick-submit-btn');

  await runWithActionLock('slots:quick-create', btn, 'Publishing...', async () => {
    try {
      const data = await ApiService.request('/slots', {
        method: 'POST',
        body: JSON.stringify({ dates: targetDates, times: selectedTimes, mode, room, maxMeetingsPerDay })
      });
      syncFromServerResponse(data);
      APP_STATE.professorCalendar.selectedDayKey = day;
      closeModal();
      renderCurrentView();
      const count = data.createdCount !== undefined ? data.createdCount : targetDates.length * selectedTimes.length;
      showToast(`Published ${count} Slot${count === 1 ? '' : 's'}`, `Saved across ${targetDates.length} date(s) at ${room}.`, 'success');
    } catch (err) {
      showToast('Publish Failed', err.message || 'Unable to publish consultation slots.', 'danger');
    }
  });
}

function openEditSlotOrAppointmentModal(kind, id) {
  const prof = getActiveProfessorProfile();
  const dateOptions = getUpcomingDateOptions(getToday(), 60);
  if (kind === 'slot') {
    const slot = prof.slots.find(s => s.id === id);
    if (!slot) return;
    if (!dateOptions.includes(slot.day)) dateOptions.unshift(slot.day);
    openModal(`
      <form onsubmit="submitEditSlotOrAppointment(event, 'slot', '${escapeHtml(slot.id)}')" class="panel-pad hierarchy-stack-16">
        <div class="modal-header">
          <div>
            <span class="caption-text font-bold text-crimson uppercase">Edit Consultation Window</span>
            <h3 class="text-lg font-extrabold text-maroon">${escapeHtml(slot.id)} • Schedule &amp; Location</h3>
          </div>
          <button type="button" onclick="closeModal()" class="modal-close-btn" aria-label="Close modal">✕</button>
        </div>
        <div class="grid-2">
          <div class="hierarchy-tight-8">
            <label for="edit-item-day" class="field-label-sm">Day &amp; Date</label>
            <select id="edit-item-day" class="form-select">
              ${dateOptions.map(d => `<option value="${escapeHtml(d)}" ${d === slot.day ? 'selected' : ''}>${escapeHtml(d)}</option>`).join('')}
            </select>
          </div>
          <div class="hierarchy-tight-8">
            <label for="edit-item-time" class="field-label-sm">Time Dropdown</label>
            <select id="edit-item-time" class="form-select">
              ${buildTimeSelectOptions(slot.time)}
            </select>
          </div>
        </div>
        <div class="grid-2">
          <div class="hierarchy-tight-8">
            <label for="edit-item-mode" class="field-label-sm">Modality</label>
            <select id="edit-item-mode" class="form-select">
              <option value="In-Person" ${!String(slot.mode || '').includes('Online') ? 'selected' : ''}>🏫 In-Person</option>
              <option value="Online (PUP Meet)" ${String(slot.mode || '').includes('Online') ? 'selected' : ''}>💻 Online (PUP Meet)</option>
            </select>
          </div>
          <div class="hierarchy-tight-8">
            <label for="edit-item-location" class="field-label-sm">Editable Location / Room / Link *</label>
            <input id="edit-item-location" type="text" required value="${escapeHtml(slot.room)}" class="form-input" />
          </div>
        </div>
        <div class="divider-top flex-row-end">
          <button type="button" onclick="closeModal()" class="btn btn-neutral">Cancel</button>
          <button id="edit-slot-submit-btn" type="submit" class="btn btn-crimson">Save Slot Changes</button>
        </div>
      </form>
    `);
  }
}

async function submitEditSlotOrAppointment(e, kind, id) {
  e.preventDefault();
  const day = document.getElementById('edit-item-day').value;
  const time = document.getElementById('edit-item-time').value;
  const mode = document.getElementById('edit-item-mode').value;
  const room = document.getElementById('edit-item-location').value.trim();
  if (!room || kind !== 'slot') return;

  const btn = document.getElementById('edit-slot-submit-btn');
  await runWithActionLock(`slot-edit:${id}`, btn, 'Saving...', async () => {
    try {
      const data = await ApiService.request(`/slots/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ day, time, mode, room })
      });
      syncFromServerResponse(data);
      APP_STATE.professorCalendar.selectedDayKey = day;
      closeModal();
      renderCurrentView();
      showToast('Slot Updated', `${id} updated to ${day} (${time}) • ${room}.`, 'success');
    } catch (err) {
      showToast('Update Failed', err.message || 'Unable to update slot.', 'danger');
    }
  });
}

function getProfessorDayEvents(prof, myApts, dayKey, filterMode = 'ALL') {
  const events = [];
  const dayApts = myApts.filter(a => a.date === dayKey);
  dayApts.forEach(apt => {
    events.push({
      kind: 'appointment', id: apt.id, time: apt.time, title: apt.studentName,
      subtitle: `${apt.studentSection || 'PUP'} • ${apt.topic}`, location: apt.location || 'TBA', mode: apt.mode, status: apt.status, apt
    });
  });
  const daySlots = (prof.slots || []).filter(s => s.day === dayKey);
  daySlots.forEach(slot => {
    if (!dayApts.some(a => a.slotId === slot.id)) {
      events.push({
        kind: 'slot', id: slot.id, time: slot.time,
        title: slot.status === 'available' ? 'Open Consultation Slot' : slot.status === 'blocked' ? 'Blocked Office Window' : (slot.bookedBy || 'Occupied Slot'),
        subtitle: slot.room, location: slot.room, mode: slot.mode,
        status: slot.status === 'available' ? 'Available' : slot.status === 'blocked' ? 'Blocked' : 'Occupied', slot
      });
    }
  });
  return events.filter(ev => {
    if (filterMode === 'booked') return ev.kind === 'appointment' || ev.status === 'Occupied';
    if (filterMode === 'available') return ev.status === 'Available';
    return true;
  });
}

function renderProfessorCalendar() {
  const prof = getActiveProfessorProfile();
  const today = getToday();
  const myApts = APP_STATE.appointments.filter(a => a.facultyId === prof.id && a.status !== 'Cancelled' && a.status !== 'Declined');
  const calState = APP_STATE.professorCalendar;
  const currentWeek = getProfessorWeekDays(calState.weekOffset);
  const weekDays = currentWeek.days;
  const monthData = buildDynamicMonthCells(calState.year, calState.month);
  const selectedDayKey = calState.selectedDayKey || formatDateKey(today);
  const selectedDayEvents = getProfessorDayEvents(prof, myApts, selectedDayKey, calState.filterMode);
  const yearsList = [today.getFullYear() - 1, today.getFullYear(), today.getFullYear() + 1, today.getFullYear() + 2];

  return `
    <div class="hierarchy-group-24">
      <div class="glass-panel panel-pad hierarchy-stack-16">
        <div class="flex-row-between">
          <div>
            <div class="flex-row-start">
              <span class="badge-pill badge-rose">${escapeHtml(calState.viewType === 'month' ? monthData.title : currentWeek.label)}</span>
              <span class="badge-pill badge-gold">Default Room: ${escapeHtml(prof.office)}</span>
            </div>
            <h2 class="text-xl font-black text-maroon mt-8">Faculty Consultation Calendar</h2>
            <p class="caption-text text-muted">Navigate across any month or year, publish recurring weekly office hours, and unblock or delete slots anytime.</p>
          </div>

          <div class="flex-row-start">
            ${calState.viewType === 'month' ? `
              <div class="flex-row-start">
                <select aria-label="Calendar month" onchange="setProfessorCalendarMonthYear(${calState.year}, this.value)" class="form-select form-input-sm">
                  ${MONTH_NAMES_FULL.map((mName, mIdx) => `<option value="${mIdx}" ${mIdx === calState.month ? 'selected' : ''}>${mName}</option>`).join('')}
                </select>
                <select aria-label="Calendar year" onchange="setProfessorCalendarMonthYear(this.value, ${calState.month})" class="form-select form-input-sm">
                  ${yearsList.map(yr => `<option value="${yr}" ${yr === calState.year ? 'selected' : ''}>${yr}</option>`).join('')}
                </select>
              </div>
            ` : ''}

            <div class="tab-strip">
              <button type="button" onclick="navigateProfessorCalendar(-1)" class="tab-btn">← Prev</button>
              <button type="button" onclick="navigateProfessorCalendar(0)" class="tab-btn">Current</button>
              <button type="button" onclick="navigateProfessorCalendar(1)" class="tab-btn">Next →</button>
            </div>

            <div class="tab-strip">
              <button type="button" onclick="setProfessorCalendarViewType('month')" class="tab-btn ${calState.viewType === 'month' ? 'is-active' : ''}">🗓 Full Month</button>
              <button type="button" onclick="setProfessorCalendarViewType('week')" class="tab-btn ${calState.viewType === 'week' ? 'is-active' : ''}">📋 Week Board</button>
            </div>

            ${renderWinCtaButton({
              defaultLabel: '<span>+ Add Slot</span>',
              winLabel: '<span>✨ Open Slot!</span>',
              onclick: `openCalendarQuickAddModal('${escapeHtml(selectedDayKey)}')`,
              extraClasses: 'btn btn-crimson'
            })}
          </div>
        </div>

        <div class="divider-top">
          <div class="mobile-scroll-row tab-strip">
            ${[{ id: 'ALL', label: 'All Events' }, { id: 'booked', label: 'Booked & Pending' }, { id: 'available', label: 'Open Slots' }].map(f => `
              <button type="button" onclick="setProfessorCalendarFilter('${f.id}')" class="tab-btn ${calState.filterMode === f.id ? 'is-active' : ''}">${f.label}</button>
            `).join('')}
          </div>
        </div>
      </div>

      ${calState.viewType === 'month' ? `
        <div class="grid-12">
          <div class="col-span-8 glass-panel overflow-hidden">
            <div class="cal-header-bar">
              <span class="text-sm font-extrabold">${escapeHtml(monthData.title)}</span>
              <span class="caption-text text-amber-light font-semibold">Click any date to inspect or add slots</span>
            </div>
            <div class="cal-weekdays-row">
              ${['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(wd => `<span class="caption-text font-black text-muted">${wd}</span>`).join('')}
            </div>
            <div class="cal-grid">
              ${monthData.cells.map(cell => {
                if (cell.empty) return `<div class="cal-cell is-empty"></div>`;
                const dayEvs = getProfessorDayEvents(prof, myApts, cell.key, calState.filterMode);
                const isSelected = cell.key === selectedDayKey;
                const bookedCount = dayEvs.filter(e => e.kind === 'appointment').length;
                const openCount = dayEvs.filter(e => e.status === 'Available').length;
                return `
                  <button type="button" onclick="setProfessorCalendarDay('${escapeHtml(cell.key)}')" class="cal-cell ${isSelected ? 'is-selected' : ''}">
                    <div class="flex-row-between w-full">
                      <span class="cal-day-num ${isSelected ? 'is-selected' : cell.isToday ? 'is-today' : ''}">${cell.dayNum}</span>
                      ${cell.isToday ? `<span class="caption-text font-bold text-crimson">Today</span>` : ''}
                    </div>
                    <div class="hierarchy-tight-8 w-full mt-4">
                      ${bookedCount > 0 ? `<div class="cal-tag-booked truncate">${bookedCount} Booked</div>` : ''}
                      ${openCount > 0 ? `<div class="cal-tag-open truncate">+${openCount} Open</div>` : ''}
                    </div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <div class="col-span-4 glass-panel panel-pad hierarchy-stack-16">
            <div class="flex-row-between divider-bottom">
              <div>
                <span class="caption-text font-bold uppercase text-crimson">Selected Day</span>
                <h3 class="text-lg font-black text-maroon">${escapeHtml(selectedDayKey)}</h3>
              </div>
              <button type="button" onclick="openCalendarQuickAddModal('${escapeHtml(selectedDayKey)}')" class="btn btn-sm btn-rose">+ Add Slot</button>
            </div>

            ${selectedDayEvents.length ? `
              <div class="hierarchy-stack-16">
                ${selectedDayEvents.map(ev => {
                  const isApt = ev.kind === 'appointment';
                  return `
                    <div class="glass-subpanel panel-pad-sm hierarchy-tight-8">
                      <div class="flex-row-between">
                        <span class="font-mono text-xs font-extrabold text-maroon">${escapeHtml(ev.time)}</span>
                        ${renderStatusBadge(ev.status)}
                      </div>
                      <h4 class="text-sm font-bold text-gray-dark">${escapeHtml(ev.title)}</h4>
                      <p class="caption-text text-muted">${escapeHtml(ev.subtitle)}</p>
                      <p class="caption-text text-gray-dark font-semibold">📍 ${escapeHtml(ev.location)}</p>
                      <div class="divider-top flex-row-between">
                        ${renderModeBadge(ev.mode)}
                        <div class="flex-row-start">
                          ${isApt ? `
                            <button type="button" onclick="openAppointmentDetailsModal('${escapeHtml(ev.id)}')" class="link-btn text-maroon">Slip</button>
                            ${ev.status === 'Confirmed' ? `<button type="button" onclick="openPostSessionCompletionModal('${escapeHtml(ev.id)}')" class="link-btn text-emerald">★ Complete</button>` : ''}
                          ` : `
                            <button type="button" onclick="openEditSlotOrAppointmentModal('slot', '${escapeHtml(ev.id)}')" class="link-btn text-maroon">✎ Edit</button>
                            ${ev.status === 'Available' ? `
                              <button type="button" onclick="toggleFacultySlotBlockState('${escapeHtml(ev.id)}', this)" class="link-btn text-amber">⛔ Block</button>
                              <button type="button" onclick="deleteFacultySlot('${escapeHtml(ev.id)}', this)" class="link-btn text-danger">🗑 Delete</button>
                            ` : ev.status === 'Blocked' ? `
                              <button type="button" onclick="toggleFacultySlotBlockState('${escapeHtml(ev.id)}', this)" class="link-btn text-emerald">✓ Unblock</button>
                              <button type="button" onclick="deleteFacultySlot('${escapeHtml(ev.id)}', this)" class="link-btn text-danger">🗑 Delete</button>
                            ` : ''}
                          `}
                        </div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            ` : `
              <div class="empty-state-box hierarchy-tight-8">
                <p class="text-sm font-bold text-maroon">No scheduled items on ${escapeHtml(selectedDayKey)}</p>
                <button type="button" onclick="openCalendarQuickAddModal('${escapeHtml(selectedDayKey)}')" class="btn btn-crimson">+ Add Slot for ${escapeHtml(selectedDayKey)}</button>
              </div>
            `}
          </div>
        </div>
      ` : `
        <div class="grid-3">
          ${weekDays.map(day => {
            const dayEvents = getProfessorDayEvents(prof, myApts, day.key, calState.filterMode);
            return `
              <div class="glass-panel overflow-hidden">
                <div class="cal-header-bar">
                  <div class="flex-row-start">
                    <span class="badge-pill badge-gold">${escapeHtml(day.shortDay)}</span>
                    <span class="font-bold text-sm">${escapeHtml(day.month)} ${escapeHtml(day.dateNum)}</span>
                  </div>
                  <button type="button" onclick="openCalendarQuickAddModal('${escapeHtml(day.key)}')" class="link-btn text-amber-light">+ Slot</button>
                </div>
                <div class="panel-pad-sm hierarchy-stack-16">
                  ${dayEvents.length ? dayEvents.map(ev => `
                    <div class="glass-subpanel panel-pad-sm hierarchy-tight-8">
                      <div class="flex-row-between">
                        <span class="font-mono text-xs font-extrabold text-maroon">${escapeHtml(ev.time)}</span>
                        ${renderStatusBadge(ev.status)}
                      </div>
                      <h4 class="text-xs font-bold text-gray-dark">${escapeHtml(ev.title)}</h4>
                      <p class="caption-text text-gray-mid">📍 ${escapeHtml(ev.location)}</p>
                    </div>
                  `).join('') : `
                    <div class="empty-state-box hierarchy-tight-8">
                      <p class="caption-text font-bold text-gray-soft">No Slots Posted</p>
                      <button type="button" onclick="openCalendarQuickAddModal('${escapeHtml(day.key)}')" class="link-btn">+ Open Slot</button>
                    </div>
                  `}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    </div>
  `;
}

function openProposeRescheduleModal(aptId) {
  const apt = APP_STATE.appointments.find(a => a.id === aptId);
  if (!apt) return;
  const dateOptions = getUpcomingDateOptions(getToday(), 45);
  const prof = getActiveProfessorProfile();
  openModal(`
    <form onsubmit="submitProposeReschedule(event, '${escapeHtml(apt.id)}')" class="panel-pad hierarchy-stack-16">
      <div class="modal-header">
        <div>
          <span class="caption-text font-bold text-blue uppercase">Two-Way Reschedule Workflow</span>
          <h3 class="text-lg font-extrabold text-maroon">Propose New Time for ${escapeHtml(apt.studentName)}</h3>
        </div>
        <button type="button" onclick="closeModal()" class="modal-close-btn" aria-label="Close modal">✕</button>
      </div>
      <div class="grid-2">
        <div class="hierarchy-tight-8">
          <label for="resched-date" class="field-label-sm">New Date</label>
          <select id="resched-date" class="form-select">
            ${dateOptions.map(d => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('')}
          </select>
        </div>
        <div class="hierarchy-tight-8">
          <label for="resched-time" class="field-label-sm">New Time Window</label>
          <select id="resched-time" class="form-select">
            ${buildTimeSelectOptions('03:00 PM - 03:30 PM')}
          </select>
        </div>
      </div>
      <div class="grid-2">
        <div class="hierarchy-tight-8">
          <label for="resched-mode" class="field-label-sm">Modality</label>
          <select id="resched-mode" class="form-select">
            <option value="Online (PUP Meet)">💻 Online (PUP Meet)</option>
            <option value="In-Person">🏫 In-Person</option>
          </select>
        </div>
        <div class="hierarchy-tight-8">
          <label for="resched-location" class="field-label-sm">Editable Location / Meet Link *</label>
          <input id="resched-location" type="text" required value="${escapeHtml(prof.meetLink || prof.office || '')}" class="form-input" />
        </div>
      </div>
      <div class="hierarchy-tight-8">
        <label for="resched-reason" class="field-label-sm">Reason for Rescheduling *</label>
        <textarea id="resched-reason" rows="2" required placeholder="e.g., College accreditation meeting moved to morning." class="form-textarea"></textarea>
      </div>
      <div class="divider-top flex-row-end">
        <button type="button" onclick="closeModal()" class="btn btn-neutral">Cancel</button>
        <button id="prof-resched-submit-btn" type="submit" class="btn btn-blue">Send Reschedule Proposal</button>
      </div>
    </form>
  `);
}

async function submitProposeReschedule(e, aptId) {
  e.preventDefault();
  const apt = APP_STATE.appointments.find(a => a.id === aptId);
  if (!apt) return;
  const date = document.getElementById('resched-date').value;
  const time = document.getElementById('resched-time').value;
  const mode = document.getElementById('resched-mode').value;
  const location = document.getElementById('resched-location').value.trim();
  const reason = document.getElementById('resched-reason').value.trim();
  if (!location || !reason) {
    showToast('Details Required', 'Please specify venue/link and reason.', 'warning');
    return;
  }

  const btn = document.getElementById('prof-resched-submit-btn');
  await runWithActionLock(`prof-propose:${aptId}`, btn, 'Sending...', async () => {
    try {
      const data = await ApiService.request(`/appointments/${encodeURIComponent(aptId)}/reschedule`, {
        method: 'POST',
        body: JSON.stringify({ date, time, mode, location, reason })
      });
      syncFromServerResponse(data);
      renderNotifications();
      closeModal();
      renderCurrentView();
      showToast('Reschedule Proposal Sent', `Sent to ${apt.studentName} for agreement.`, 'info');
    } catch (err) {
      showToast('Proposal Failed', err.message || 'Unable to send reschedule proposal.', 'danger');
    }
  });
}

function setProfessorAvailabilityDayFilter(dayKey) {
  APP_STATE.professorAvailabilityFilter.selectedDay = dayKey;
  renderCurrentView();
}

function toggleAllProfessorAvailabilityDays(expand) {
  APP_STATE.professorAvailabilityFilter.expandAll = expand;
  renderCurrentView();
}

function renderProfessorAvailability() {
  const prof = getActiveProfessorProfile();
  const dateOptions = getUpcomingDateOptions(getToday(), 60);
  const availFilter = APP_STATE.professorAvailabilityFilter;

  const groupedByDayMap = new Map();
  (prof.slots || []).forEach(slot => {
    if (!groupedByDayMap.has(slot.day)) groupedByDayMap.set(slot.day, []);
    groupedByDayMap.get(slot.day).push(slot);
  });

  const dayGroups = Array.from(groupedByDayMap.entries())
    .sort((a, b) => parseDateKey(a[0]) - parseDateKey(b[0]))
    .map(([day, slots]) => ({
      day,
      slots,
      openCount: slots.filter(s => s.status === 'available').length,
      blockedCount: slots.filter(s => s.status === 'blocked').length,
      occupiedCount: slots.filter(s => s.status === 'occupied').length
    }));

  const visibleDayGroups = availFilter.selectedDay === 'ALL'
    ? dayGroups
    : dayGroups.filter(g => g.day === availFilter.selectedDay);

  return `
    <div class="hierarchy-group-24">
      <div class="glass-panel panel-pad flex-row-between">
        <div>
          <h3 class="text-base font-extrabold text-maroon">Google Calendar &amp; Scheduled Meet Sync</h3>
          <p class="caption-text text-muted">Connect your Google account so approved appointments appear on your calendar with a scheduled meeting link.</p>
        </div>
        ${prof.googleCalendarConnected
          ? `<span class="badge-pill badge-emerald">✓ Google Calendar Connected</span>`
          : `<button type="button" onclick="connectGoogleCalendar()" class="btn btn-maroon">Connect Google Calendar</button>`}
      </div>

      <form onsubmit="publishNewFacultySlot(event)" class="glass-panel panel-pad hierarchy-stack-16">
        <div>
          <h3 class="text-lg font-extrabold text-maroon">Publish Consultation Slots (Single Date or Recurring Weekly)</h3>
          <p class="caption-text text-muted mt-4">Select multiple 30-minute windows and optionally toggle "Repeat Weekly" across the semester.</p>
        </div>
        <div class="grid-3">
          <div class="hierarchy-tight-8">
            <label for="new-slot-day" class="field-label-sm">Start Date</label>
            <select id="new-slot-day" class="form-select">
              ${dateOptions.map(d => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('')}
            </select>
          </div>
          <div class="hierarchy-tight-8">
            <label for="new-slot-mode" class="field-label-sm">Modality</label>
            <select id="new-slot-mode" class="form-select">
              <option value="In-Person">🏫 In-Person</option>
              <option value="Online (PUP Meet)">💻 Online (PUP Meet)</option>
            </select>
          </div>
          <div class="hierarchy-tight-8">
            <label for="new-slot-location" class="field-label-sm">Editable Location / Link</label>
            <input id="new-slot-location" type="text" required value="${escapeHtml(prof.office)}" class="form-input" />
          </div>
          <div class="hierarchy-tight-8">
            <label for="new-slot-max-daily" class="field-label-sm">Max Meetings Per Day</label>
            <input id="new-slot-max-daily" type="number" min="1" max="20" value="${escapeHtml(prof.maxMeetingsPerDay || 5)}" class="form-input" />
          </div>
        </div>

        <div class="repeat-weekly-box hierarchy-tight-8">
          <label class="flex-row-between">
            <div>
              <span class="text-xs font-extrabold text-maroon block">🔁 Repeat Weekly Until End of Semester</span>
              <span class="caption-text text-muted">Batch-create weekly office hours on chosen days of the week</span>
            </div>
            <input id="avail-batch-repeat-toggle" type="checkbox" onchange="toggleRepeatWeeklyOptions('avail-batch')" />
          </label>
          <div id="avail-batch-repeat-panel" class="hidden divider-top flex-row-between">
            <div class="flex-row-start">
              ${[{ idx: 1, lbl: 'Mon' }, { idx: 2, lbl: 'Tue' }, { idx: 3, lbl: 'Wed' }, { idx: 4, lbl: 'Thu' }, { idx: 5, lbl: 'Fri' }, { idx: 6, lbl: 'Sat' }].map(w => `
                <label class="weekday-chip">
                  <input type="checkbox" name="avail-batch-weekdays" value="${w.idx}" ${w.idx === 1 || w.idx === 3 ? 'checked' : ''} />
                  <span>${w.lbl}</span>
                </label>
              `).join('')}
            </div>
            <div class="flex-row-start">
              <label for="avail-batch-repeat-until" class="caption-text font-bold text-gray-dark">Until:</label>
              <input id="avail-batch-repeat-until" type="date" value="${getDefaultSemesterEndDate()}" class="form-input form-input-sm" />
            </div>
          </div>
        </div>

        <div class="hierarchy-tight-8">
          <span class="field-label-sm">Time Windows (Multiple Selection) *</span>
          ${buildMultiTimeChecklist('avail-batch', ['01:00 PM - 01:30 PM', '01:30 PM - 02:00 PM', '02:00 PM - 02:30 PM'])}
        </div>

        <div class="flex-row-end">
          ${renderWinCtaButton({
            id: 'avail-publish-btn',
            type: 'submit',
            defaultLabel: '+ Publish Consultation Slots',
            winLabel: '✨ Slots Published to Students!',
            extraClasses: 'btn btn-crimson btn-lg'
          })}
        </div>
      </form>

      <div class="glass-panel panel-pad hierarchy-stack-16">
        <div class="flex-row-between divider-bottom">
          <div>
            <h3 class="text-lg font-extrabold text-maroon">Your Active &amp; Blocked Consultation Slots (Categorized by Day)</h3>
            <p class="caption-text text-muted mt-4">Grouped chronologically into collapsible day sections.</p>
          </div>
          <div class="flex-row-start shrink-0">
            <span class="badge-pill badge-rose">${dayGroups.length} Days • ${prof.slots.length} Slots</span>
            <button type="button" onclick="toggleAllProfessorAvailabilityDays(true)" class="btn btn-sm btn-outline">Expand All</button>
            <button type="button" onclick="toggleAllProfessorAvailabilityDays(false)" class="btn btn-sm btn-outline">Fold All</button>
          </div>
        </div>

        ${dayGroups.length ? `
          <div class="mobile-scroll-row">
            <button type="button" onclick="setProfessorAvailabilityDayFilter('ALL')" class="pill-filter-btn ${availFilter.selectedDay === 'ALL' ? 'is-active' : ''}">All Dates (${dayGroups.length})</button>
            ${dayGroups.map(g => `
              <button type="button" onclick="setProfessorAvailabilityDayFilter('${escapeHtml(g.day)}')" class="pill-filter-btn ${availFilter.selectedDay === g.day ? 'is-active-crimson' : ''}">${escapeHtml(g.day)} (${g.slots.length})</button>
            `).join('')}
          </div>

          <div class="hierarchy-stack-16">
            ${visibleDayGroups.map((group, gIdx) => `
              <details ${availFilter.expandAll || gIdx < 3 ? 'open' : ''} class="frosted-accordion glass-subpanel panel-pad-sm">
                <summary class="flex-row-between">
                  <div class="flex-row-start">
                    <span class="avatar-square-sm">${escapeHtml(group.day.slice(0, 3).toUpperCase())}</span>
                    <div>
                      <h4 class="text-base font-extrabold text-maroon">${escapeHtml(group.day)}</h4>
                      <p class="caption-text text-muted">${group.slots.length} scheduled window${group.slots.length === 1 ? '' : 's'}</p>
                    </div>
                  </div>
                  <div class="flex-row-start">
                    ${group.openCount > 0 ? `<span class="badge-pill badge-emerald">✓ ${group.openCount} Open</span>` : ''}
                    ${group.occupiedCount > 0 ? `<span class="badge-pill badge-danger">🔒 ${group.occupiedCount} Booked</span>` : ''}
                    ${group.blockedCount > 0 ? `<span class="badge-pill badge-slate">⛔ ${group.blockedCount} Blocked</span>` : ''}
                    <svg class="accordion-chevron icon-md text-maroon" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/></svg>
                  </div>
                </summary>

                <div class="grid-3 mt-16 divider-top">
                  ${group.slots.map(s => {
                    const isAvail = s.status === 'available';
                    const isBlocked = s.status === 'blocked';
                    return `
                      <div class="avail-slot-card ${isAvail ? 'is-avail' : isBlocked ? 'slot-blocked' : 'is-occupied'} hierarchy-tight-8">
                        <div class="flex-row-between">
                          <span class="font-mono text-sm font-black text-maroon">${escapeHtml(s.time)}</span>
                          ${renderStatusBadge(isAvail ? 'Available' : isBlocked ? 'Blocked' : 'Occupied')}
                        </div>
                        <p class="caption-text text-gray-mid truncate">📍 ${escapeHtml(s.room)}</p>
                        <div class="divider-top flex-row-between">
                          ${renderModeBadge(s.mode)}
                          <div class="flex-row-start">
                            <button type="button" onclick="openEditSlotOrAppointmentModal('slot', '${escapeHtml(s.id)}')" class="link-btn text-maroon">✎ Edit</button>
                            ${isAvail ? `
                              <button type="button" onclick="toggleFacultySlotBlockState('${escapeHtml(s.id)}', this)" class="link-btn text-amber">⛔ Block</button>
                              <button type="button" onclick="deleteFacultySlot('${escapeHtml(s.id)}', this)" class="link-btn text-danger">🗑 Delete</button>
                            ` : isBlocked ? `
                              <button type="button" onclick="toggleFacultySlotBlockState('${escapeHtml(s.id)}', this)" class="link-btn text-emerald">✓ Unblock</button>
                              <button type="button" onclick="deleteFacultySlot('${escapeHtml(s.id)}', this)" class="link-btn text-danger">🗑 Delete</button>
                            ` : `<span class="caption-text font-mono text-gray-soft">${escapeHtml(s.bookedBy || 'Locked')}</span>`}
                          </div>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              </details>
            `).join('')}
          </div>
        ` : `
          <div class="empty-state-box hierarchy-tight-8">
            <p class="text-sm font-bold text-maroon">No consultation slots published yet</p>
            <p class="caption-text text-muted">Use the batch slot publisher above to open office hours for students.</p>
          </div>
        `}
      </div>
    </div>
  `;
}

async function connectGoogleCalendar() {
  try {
    const data = await ApiService.request('/auth/google/url', { method: 'GET' });
    if (data && data.url) {
      window.location.href = data.url;
    } else {
      showToast('Google Calendar', 'Google OAuth URL is not configured on the backend yet.', 'info');
    }
  } catch (err) {
    showToast('Connection Failed', err.message || 'Unable to start Google Calendar connection.', 'danger');
  }
}

async function publishNewFacultySlot(e) {
  e.preventDefault();
  const prof = getActiveProfessorProfile();
  const day = document.getElementById('new-slot-day').value;
  const selectedTimes = getSelectedTimesFromChecklist('avail-batch');
  const mode = document.getElementById('new-slot-mode').value;
  const customRoom = document.getElementById('new-slot-location').value.trim();
  const maxDailyInput = document.getElementById('new-slot-max-daily');
  const maxMeetingsPerDay = maxDailyInput ? (parseInt(maxDailyInput.value, 10) || 5) : 5;
  if (!selectedTimes.length) {
    showToast('Select Time Window(s)', 'Please check at least one 30-minute time window.', 'warning');
    return;
  }
  const room = customRoom || (mode.includes('Online') ? prof.meetLink : prof.office);
  const targetDates = generateTargetDatesForSlotCreation('avail-batch', day);
  const btn = document.getElementById('avail-publish-btn');

  await runWithActionLock('slots:batch-create', btn, 'Publishing...', async () => {
    try {
      const data = await ApiService.request('/slots', {
        method: 'POST',
        body: JSON.stringify({ dates: targetDates, times: selectedTimes, mode, room, maxMeetingsPerDay })
      });
      syncFromServerResponse(data);
      renderCurrentView();
      const count = data.createdCount !== undefined ? data.createdCount : targetDates.length * selectedTimes.length;
      showToast(`Published ${count} Slot${count === 1 ? '' : 's'}`, `Added across ${targetDates.length} date(s).`, 'success');
    } catch (err) {
      showToast('Publish Failed', err.message || 'Unable to publish consultation slots.', 'danger');
    }
  });
}

async function toggleFacultySlotBlockState(slotId, btnEl) {
  const prof = getActiveProfessorProfile();
  const slot = prof.slots.find(s => s.id === slotId);
  if (!slot || (slot.status !== 'available' && slot.status !== 'blocked')) return;
  const nextBlocked = slot.status === 'available';

  await runWithActionLock(`slot-block:${slotId}`, btnEl, 'Updating...', async () => {
    try {
      const data = await ApiService.request(`/slots/${encodeURIComponent(slotId)}/block`, {
        method: 'PATCH',
        body: JSON.stringify({ blocked: nextBlocked })
      });
      syncFromServerResponse(data);
      renderCurrentView();
      showToast(
        nextBlocked ? 'Slot Blocked' : 'Slot Unblocked',
        `${slot.day} (${slot.time}) is now ${nextBlocked ? 'blocked' : 'open'}.`,
        nextBlocked ? 'warning' : 'success'
      );
    } catch (err) {
      showToast('Update Failed', err.message || 'Unable to update slot status.', 'danger');
    }
  });
}

async function deleteFacultySlot(slotId, btnEl) {
  const prof = getActiveProfessorProfile();
  const slot = prof.slots.find(s => s.id === slotId);
  if (!slot) return;

  await runWithActionLock(`slot-del:${slotId}`, btnEl, 'Deleting...', async () => {
    try {
      const data = await ApiService.request(`/slots/${encodeURIComponent(slotId)}`, {
        method: 'DELETE'
      });
      if (Array.isArray(data.slots) || Array.isArray(data.faculty)) {
        syncFromServerResponse(data);
      } else {
        const fac = APP_STATE.faculty.find(f => f.id === prof.id);
        if (fac && Array.isArray(fac.slots)) {
          fac.slots = fac.slots.filter(s => s.id !== slotId);
        }
      }
      renderCurrentView();
      showToast('Slot Deleted', `Removed ${slot.day} (${slot.time}).`, 'info');
    } catch (err) {
      showToast('Delete Failed', err.message || 'Unable to delete slot.', 'danger');
    }
  });
}

// =============================================================================
// 9C. ADMIN PORTAL VIEWS & API ACTIONS
// =============================================================================
function renderAdminDashboard() {
  const totalApts = APP_STATE.appointments.length;
  const confirmedApts = APP_STATE.appointments.filter(a => a.status === 'Confirmed' || a.status === 'Completed').length;
  const onlineApts = APP_STATE.appointments.filter(a => String(a.mode || '').toLowerCase().includes('online')).length;
  const inPersonApts = totalApts - onlineApts;
  const fulfillmentPct = totalApts > 0 ? Math.round((confirmedApts / totalApts) * 100) : 0;

  const collegeBreakdown = APP_STATE.colleges.map(col => {
    const count = APP_STATE.appointments.filter(a => a.college === col.code).length;
    const pct = totalApts > 0 ? Math.round((count / totalApts) * 100) : 0;
    return { label: `${col.code} — ${col.name}`, count, pct };
  });

  return `
    <div class="hierarchy-section-32">
      <section class="pup-hero-gradient dashboard-welcome">
        <div class="dashboard-welcome-inner">
          <div class="hierarchy-stack-16">
            <span class="badge-pill badge-gold">★ Executive Base of Operations • OVPAA</span>
            <div class="hierarchy-tight-8">
              <h2>University-Wide Consultation Analytics</h2>
              <p class="text-sm text-rose-light">
                Real-time consultation utilization across PUP campuses, buildings, and academic colleges.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section class="grid-4">
        <div class="glass-panel glass-hover-lift panel-pad hierarchy-tight-8">
          <span class="caption-text font-bold uppercase text-muted">Total Bookings</span>
          <div class="text-3xl font-black text-maroon">${totalApts}</div>
          <p class="caption-text text-muted">Across all colleges</p>
        </div>
        <div class="glass-panel glass-hover-lift panel-pad hierarchy-tight-8">
          <span class="caption-text font-bold uppercase text-muted">Fulfillment Rate</span>
          <div class="text-3xl font-black text-emerald">${fulfillmentPct}%</div>
          <p class="caption-text text-muted">${confirmedApts} Confirmed &amp; Completed</p>
        </div>
        <div class="glass-panel glass-hover-lift panel-pad hierarchy-tight-8">
          <span class="caption-text font-bold uppercase text-muted">Campuses &amp; Colleges</span>
          <div class="text-3xl font-black text-maroon">${APP_STATE.campuses.length} / ${APP_STATE.colleges.length}</div>
          <p class="caption-text text-muted">Registered academic units</p>
        </div>
        <div class="glass-panel glass-hover-lift panel-pad hierarchy-tight-8">
          <span class="caption-text font-bold uppercase text-muted">Modality Split</span>
          <div class="text-xl font-black text-maroon">${inPersonApts} Room / ${onlineApts} Online</div>
          <p class="caption-text text-muted">Hybrid advising balance</p>
        </div>
      </section>

      <section class="grid-12">
        <div class="col-span-6 glass-panel panel-pad hierarchy-stack-16">
          <div>
            <h3 class="text-lg font-extrabold text-maroon">Consultation Volume by PUP College</h3>
            <p class="caption-text text-muted">Computed directly from active appointment records</p>
          </div>
          <div class="hierarchy-stack-16">
            ${collegeBreakdown.length ? collegeBreakdown.map(row => `
              <div class="hierarchy-tight-8">
                <div class="flex-row-between text-xs font-bold">
                  <span class="text-gray-dark">${escapeHtml(row.label)}</span>
                  <span class="text-maroon">${row.count} session${row.count === 1 ? '' : 's'} (${row.pct}%)</span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" style="width: ${row.pct}%"></div>
                </div>
              </div>
            `).join('') : `
              <div class="empty-state-box caption-text text-muted">No colleges registered yet. Add campuses and colleges to view breakdown metrics.</div>
            `}
          </div>
        </div>

        <div class="col-span-6 glass-panel panel-pad flex-col-between hierarchy-stack-16">
          <div>
            <h3 class="text-lg font-extrabold text-maroon">Executive Governance Actions</h3>
            <p class="caption-text text-muted mt-4">Manage PUP campuses, buildings, colleges, and university-wide bulletins.</p>
          </div>
          <div class="hierarchy-stack-16">
            <div class="glass-subpanel panel-pad-sm flex-row-between">
              <div>
                <p class="text-sm font-bold text-gray-dark">Campus &amp; College Categorization</p>
                <p class="caption-text text-muted">${APP_STATE.campuses.length} Campus Zones • ${APP_STATE.colleges.length} Colleges</p>
              </div>
              ${renderStatusBadge('Confirmed')}
            </div>
            <div class="glass-subpanel panel-pad-sm flex-row-between">
              <div>
                <p class="text-sm font-bold text-gray-dark">Server-Enforced RBAC &amp; Email Auth</p>
                <p class="caption-text text-muted">Standard Email, Gmail &amp; Yahoo accounts</p>
              </div>
              ${renderStatusBadge('Confirmed')}
            </div>
          </div>
          <div class="divider-top grid-2">
            ${renderWinCtaButton({
              defaultLabel: '+ Post Campus Advisory',
              winLabel: '📢 Broadcast Bulletin!',
              onclick: "navigateTo('announcements')",
              extraClasses: 'btn btn-crimson btn-block'
            })}
            <button type="button" onclick="navigateTo('faculty-roster')" class="btn btn-outline btn-block">Manage Campuses &amp; Colleges</button>
          </div>
        </div>
      </section>

      <details open class="frosted-accordion glass-panel panel-pad">
        <summary class="flex-row-between">
          <div>
            <h3 class="text-lg font-extrabold text-maroon">Institutional Audit Trail</h3>
            <p class="caption-text text-muted">Server-recorded log of slot creations, bookings, and schedule confirmations</p>
          </div>
          <svg class="accordion-chevron icon-md text-maroon" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/></svg>
        </summary>
        <div class="table-scroll mt-16 divider-top">
          <table class="data-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Actor</th>
                <th>Action</th>
                <th>Unit</th>
              </tr>
            </thead>
            <tbody>
              ${APP_STATE.auditLogs.length ? APP_STATE.auditLogs.map(log => `
                <tr>
                  <td class="font-mono text-xs text-muted">${escapeHtml(log.time)}</td>
                  <td class="font-bold text-gray-dark">${escapeHtml(log.actor)}</td>
                  <td class="text-gray-mid">${escapeHtml(log.action)}</td>
                  <td><span class="badge-pill badge-rose">${escapeHtml(log.college || 'OVPAA')}</span></td>
                </tr>
              `).join('') : `
                <tr>
                  <td colspan="4" class="text-center caption-text text-muted">No server audit logs recorded yet.</td>
                </tr>
              `}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  `;
}

async function addAdminCampus(e) {
  e.preventDefault();
  const name = document.getElementById('new-campus-name').value.trim();
  const location = document.getElementById('new-campus-location').value.trim();
  const description = document.getElementById('new-campus-desc').value.trim() || 'PUP Academic Campus / Building Zone';
  if (!name || !location) return;

  const btn = document.getElementById('add-campus-submit-btn');
  await runWithActionLock('admin:add-campus', btn, 'Adding...', async () => {
    try {
      const data = await ApiService.request('/admin/campuses', {
        method: 'POST',
        body: JSON.stringify({ name, location, description })
      });
      syncFromServerResponse(data);
      renderCurrentView();
      showToast('Campus / Building Added', `${name} is now available for college categorization.`, 'success');
    } catch (err) {
      showToast('Failed to Add Campus', err.message || 'Unable to register campus.', 'danger');
    }
  });
}

async function addAdminCollege(e) {
  e.preventDefault();
  const code = document.getElementById('new-college-code').value.trim().toUpperCase();
  const name = document.getElementById('new-college-name').value.trim();
  const campusId = document.getElementById('new-college-campus').value;
  const dean = document.getElementById('new-college-dean').value.trim() || 'Assigned College Dean';
  if (!code || !name || !campusId) {
    showToast('Missing Fields', 'Please provide College Code, Name, and Campus.', 'warning');
    return;
  }

  const btn = document.getElementById('add-college-submit-btn');
  await runWithActionLock('admin:add-college', btn, 'Registering...', async () => {
    try {
      const data = await ApiService.request('/admin/colleges', {
        method: 'POST',
        body: JSON.stringify({ code, name, campusId, dean })
      });
      syncFromServerResponse(data);
      renderCurrentView();
      showToast('College Registered', `${code} — ${name} saved to registry.`, 'success');
    } catch (err) {
      showToast('Failed to Add College', err.message || 'Unable to register college.', 'danger');
    }
  });
}

async function deleteAdminCollege(colId, btnEl) {
  const col = APP_STATE.colleges.find(c => c.id === colId);
  if (!col) return;
  await runWithActionLock(`admin:del-college:${colId}`, btnEl, '...', async () => {
    try {
      const data = await ApiService.request(`/admin/colleges/${encodeURIComponent(colId)}`, {
        method: 'DELETE'
      });
      if (Array.isArray(data.colleges)) {
        syncFromServerResponse(data);
      } else {
        APP_STATE.colleges = APP_STATE.colleges.filter(c => c.id !== colId);
      }
      renderCurrentView();
      showToast('College Removed', `${col.code} (${col.name}) removed from registry.`, 'info');
    } catch (err) {
      showToast('Delete Failed', err.message || 'Unable to remove college.', 'danger');
    }
  });
}

function renderAdminFacultyRoster() {
  return `
    <div class="hierarchy-group-24">
      <div class="glass-panel panel-pad hierarchy-stack-16">
        <div class="flex-row-between divider-bottom">
          <div>
            <span class="badge-pill badge-rose">OVPAA Institutional Registry</span>
            <h2 class="text-xl font-extrabold text-maroon mt-4">PUP Campuses, Buildings &amp; Colleges Management</h2>
            <p class="caption-text text-muted mt-4">Add new campuses/buildings and register colleges under their assigned campus.</p>
          </div>
          <span class="badge-pill badge-gold">${APP_STATE.campuses.length} Campuses • ${APP_STATE.colleges.length} Colleges</span>
        </div>

        <div class="grid-2">
          <form onsubmit="addAdminCampus(event)" class="glass-subpanel panel-pad hierarchy-stack-16">
            <div>
              <h3 class="text-base font-extrabold text-maroon">🏛 Step A: Add Campus or Building Zone</h3>
              <p class="caption-text text-muted mt-4">Create a campus location before assigning colleges to it.</p>
            </div>
            <div class="hierarchy-tight-8">
              <label for="new-campus-name" class="field-label-sm">Campus / Building Name *</label>
              <input id="new-campus-name" type="text" required placeholder="e.g., Hasmin Building" class="form-input" />
            </div>
            <div class="grid-2">
              <div class="hierarchy-tight-8">
                <label for="new-campus-location" class="field-label-sm">Street / Wing Location *</label>
                <input id="new-campus-location" type="text" required placeholder="e.g., Pureza St., Sta. Mesa" class="form-input form-input-sm" />
              </div>
              <div class="hierarchy-tight-8">
                <label for="new-campus-desc" class="field-label-sm">Building Description</label>
                <input id="new-campus-desc" type="text" placeholder="e.g., Communication & Media Labs" class="form-input form-input-sm" />
              </div>
            </div>
            <div class="flex-row-end">
              <button id="add-campus-submit-btn" type="submit" class="btn btn-maroon">+ Add Campus / Building</button>
            </div>
          </form>

          <form onsubmit="addAdminCollege(event)" class="glass-subpanel panel-pad hierarchy-stack-16">
            <div>
              <h3 class="text-base font-extrabold text-maroon">🎓 Step B: Add College &amp; Assign to Campus</h3>
              <p class="caption-text text-muted mt-4">Categorize each college under its designated PUP campus or building.</p>
            </div>
            <div class="grid-2">
              <div class="hierarchy-tight-8">
                <label for="new-college-code" class="field-label-sm">College Acronym *</label>
                <input id="new-college-code" type="text" required maxlength="10" placeholder="e.g., CHK" class="form-input form-input-sm uppercase font-bold" />
              </div>
              <div class="hierarchy-tight-8">
                <label for="new-college-name" class="field-label-sm">Full College Name *</label>
                <input id="new-college-name" type="text" required placeholder="e.g., College of Human Kinetics" class="form-input form-input-sm" />
              </div>
            </div>
            <div class="grid-2">
              <div class="hierarchy-tight-8">
                <label for="new-college-campus" class="field-label-sm">Assign to Campus / Building *</label>
                <select id="new-college-campus" class="form-select form-input-sm font-bold text-maroon" ${APP_STATE.campuses.length ? '' : 'disabled'}>
                  ${APP_STATE.campuses.length
                    ? APP_STATE.campuses.map(cmp => `<option value="${escapeHtml(cmp.id)}">${escapeHtml(cmp.name)}</option>`).join('')
                    : `<option value="">Add a campus first</option>`}
                </select>
              </div>
              <div class="hierarchy-tight-8">
                <label for="new-college-dean" class="field-label-sm">College Dean / Coordinator</label>
                <input id="new-college-dean" type="text" placeholder="e.g., Prof. Juanita Santos" class="form-input form-input-sm" />
              </div>
            </div>
            <div class="flex-row-end">
              ${renderWinCtaButton({
                id: 'add-college-submit-btn',
                type: 'submit',
                defaultLabel: '+ Register College to Campus',
                winLabel: '🎓 College Added & Categorized!',
                extraClasses: 'btn btn-crimson',
                disabled: !APP_STATE.campuses.length
              })}
            </div>
          </form>
        </div>

        <div class="hierarchy-stack-16 pt-8">
          <h3 class="text-sm font-extrabold uppercase text-maroon">Registered Colleges Categorized by Campus / Building</h3>
          ${APP_STATE.campuses.length ? `
            <div class="grid-2">
              ${APP_STATE.campuses.map(cmp => {
                const cmpColleges = APP_STATE.colleges.filter(c => c.campusId === cmp.id);
                return `
                  <div class="glass-subpanel panel-pad hierarchy-stack-16">
                    <div class="flex-row-between divider-bottom">
                      <div>
                        <span class="badge-pill badge-maroon">🏛 ${escapeHtml(cmp.name)}</span>
                        <p class="caption-text text-muted mt-4">📍 ${escapeHtml(cmp.location || 'PUP Campus')}</p>
                      </div>
                      <span class="caption-text font-extrabold text-crimson">${cmpColleges.length} College${cmpColleges.length === 1 ? '' : 's'}</span>
                    </div>
                    ${cmpColleges.length ? `
                      <div class="hierarchy-tight-8">
                        ${cmpColleges.map(col => {
                          const facCount = APP_STATE.faculty.filter(f => f.college === col.code).length;
                          return `
                            <div class="info-card-white flex-row-between">
                              <div class="min-w-0">
                                <div class="flex-row-start">
                                  <span class="badge-pill badge-rose">${escapeHtml(col.code)}</span>
                                  <span class="text-xs font-bold text-gray-dark truncate">${escapeHtml(col.name)}</span>
                                </div>
                                <p class="caption-text text-muted mt-4">Dean: ${escapeHtml(col.dean || 'TBA')} • <strong>${facCount} Faculty</strong></p>
                              </div>
                              <button type="button" onclick="deleteAdminCollege('${escapeHtml(col.id)}', this)" title="Remove College" class="btn btn-sm btn-outline-danger shrink-0">✕</button>
                            </div>
                          `;
                        }).join('')}
                      </div>
                    ` : `<p class="caption-text text-muted italic">No colleges assigned to this building yet.</p>`}
                  </div>
                `;
              }).join('')}
            </div>
          ` : `
            <div class="empty-state-box caption-text text-muted">No campuses or buildings registered yet. Add one in Step A above.</div>
          `}
        </div>
      </div>

      <form onsubmit="createAdminFacultyAccount(event)" class="glass-panel panel-pad hierarchy-stack-16">
        <div>
          <h3 class="text-lg font-extrabold text-maroon">👤 Create Faculty Account (With Temporary Password)</h3>
          <p class="caption-text text-muted mt-4">Admin-created faculty accounts can sign in and change their temporary password.</p>
        </div>
        <div class="grid-3">
          <div class="hierarchy-tight-8">
            <label for="new-fac-id" class="field-label-sm">Faculty ID *</label>
            <input id="new-fac-id" type="text" required placeholder="e.g., FAC-0003" class="form-input form-input-sm font-mono" />
          </div>
          <div class="hierarchy-tight-8">
            <label for="new-fac-name" class="field-label-sm">Full Name *</label>
            <input id="new-fac-name" type="text" required placeholder="e.g., Prof. Maria Santos" class="form-input form-input-sm" />
          </div>
          <div class="hierarchy-tight-8">
            <label for="new-fac-email" class="field-label-sm">Email (Gmail / Yahoo) *</label>
            <input id="new-fac-email" type="email" required placeholder="name@gmail.com" class="form-input form-input-sm" />
          </div>
          <div class="hierarchy-tight-8">
            <label for="new-fac-college" class="field-label-sm">College *</label>
            <input id="new-fac-college" type="text" required placeholder="e.g., CPSPA" class="form-input form-input-sm uppercase" />
          </div>
          <div class="hierarchy-tight-8">
            <label for="new-fac-office" class="field-label-sm">Office / Room *</label>
            <input id="new-fac-office" type="text" required placeholder="e.g., Room 303, South Wing" class="form-input form-input-sm" />
          </div>
          <div class="hierarchy-tight-8">
            <label for="new-fac-temp-pw" class="field-label-sm">Temporary Password *</label>
            <input id="new-fac-temp-pw" type="text" required minlength="8" placeholder="At least 8 characters" class="form-input form-input-sm font-mono" />
          </div>
        </div>
        <div class="flex-row-end">
          <button id="create-fac-btn" type="submit" class="btn btn-crimson">+ Create Faculty Account</button>
        </div>
      </form>

      <div class="glass-panel panel-pad hierarchy-stack-16">
        <div>
          <h3 class="text-lg font-extrabold text-maroon">Faculty &amp; Department Roster</h3>
          <p class="caption-text text-muted mt-4">Activate or suspend consultation scheduling access per faculty advisor.</p>
        </div>
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>Faculty Member</th>
                <th>College / Dept</th>
                <th>Office Room</th>
                <th>Status</th>
                <th class="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              ${APP_STATE.faculty.length ? APP_STATE.faculty.map(f => `
                <tr>
                  <td class="font-bold text-gray-dark">${escapeHtml(f.name)}</td>
                  <td>${escapeHtml(f.college)} • ${escapeHtml(f.department)}</td>
                  <td class="caption-text text-gray-soft">${escapeHtml(f.office)}</td>
                  <td>${renderStatusBadge(f.active ? 'Confirmed' : 'Cancelled')}</td>
                  <td class="text-right">
                    <div class="flex-row-end">
                      <button type="button" onclick="openAdminCustomizeHoursModal('${escapeHtml(f.id)}')" class="btn btn-sm btn-outline-blue">🗓 Hours</button>
                      <button type="button" onclick="toggleFacultyActive('${escapeHtml(f.id)}', this)" class="btn btn-sm btn-outline">${f.active ? 'Set On Leave' : 'Activate'}</button>
                      <button type="button" onclick="deleteAdminFaculty('${escapeHtml(f.id)}', this)" class="btn btn-sm btn-outline-danger">Remove</button>
                    </div>
                  </td>
                </tr>
              `).join('') : `
                <tr>
                  <td colspan="5" class="text-center caption-text text-muted">No faculty records found.</td>
                </tr>
              `}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

async function toggleFacultyActive(facId, btnEl) {
  const fac = APP_STATE.faculty.find(f => f.id === facId);
  if (!fac) return;
  const nextActive = !fac.active;
  await runWithActionLock(`admin:fac-status:${facId}`, btnEl, 'Updating...', async () => {
    try {
      const data = await ApiService.request(`/admin/faculty/${encodeURIComponent(facId)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ active: nextActive })
      });
      syncFromServerResponse(data);
      renderCurrentView();
      showToast('Faculty Status Updated', `${fac.name} is now ${nextActive ? 'Active' : 'On Leave'}.`, 'info');
    } catch (err) {
      showToast('Update Failed', err.message || 'Unable to update faculty status.', 'danger');
    }
  });
}

async function createAdminFacultyAccount(e) {
  e.preventDefault();
  const payload = {
    facultyId: document.getElementById('new-fac-id').value.trim(),
    name: document.getElementById('new-fac-name').value.trim(),
    email: document.getElementById('new-fac-email').value.trim(),
    college: document.getElementById('new-fac-college').value.trim().toUpperCase(),
    office: document.getElementById('new-fac-office').value.trim(),
    temporaryPassword: document.getElementById('new-fac-temp-pw').value
  };
  if (!isValidEmail(payload.email)) {
    showToast('Invalid Email', 'Please enter a valid Gmail or Yahoo address.', 'warning');
    return;
  }
  const btn = document.getElementById('create-fac-btn');
  await runWithActionLock('admin:create-fac', btn, 'Creating...', async () => {
    try {
      const data = await ApiService.request('/admin/faculty', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      syncFromServerResponse(data);
      renderCurrentView();
      showToast('Faculty Created', `${payload.name} added with a temporary password.`, 'success');
    } catch (err) {
      showToast('Creation Failed', err.message || 'Unable to create faculty account.', 'danger');
    }
  });
}

async function deleteAdminFaculty(facId, btnEl) {
  const fac = APP_STATE.faculty.find(f => f.id === facId);
  if (!fac) return;
  await runWithActionLock(`admin:del-fac:${facId}`, btnEl, 'Removing...', async () => {
    try {
      const data = await ApiService.request(`/admin/faculty/${encodeURIComponent(facId)}`, { method: 'DELETE' });
      if (Array.isArray(data.faculty)) syncFromServerResponse(data);
      else APP_STATE.faculty = APP_STATE.faculty.filter(f => f.id !== facId);
      renderCurrentView();
      showToast('Account Removed', `${fac.name} has been removed from the roster.`, 'info');
    } catch (err) {
      showToast('Remove Failed', err.message || 'Unable to remove faculty account.', 'danger');
    }
  });
}

function openAdminCustomizeHoursModal(facId) {
  const fac = APP_STATE.faculty.find(f => f.id === facId);
  if (!fac) return;
  const dateOptions = getUpcomingDateOptions(getToday(), 45);
  openModal(`
    <form onsubmit="submitAdminCustomizeHours(event, '${escapeHtml(fac.id)}')" class="panel-pad hierarchy-stack-16">
      <div class="modal-header">
        <div>
          <span class="caption-text font-bold text-crimson uppercase">Super Admin Schedule Control</span>
          <h3 class="text-lg font-extrabold text-maroon">Customize Hours — ${escapeHtml(fac.name)}</h3>
        </div>
        <button type="button" onclick="closeModal()" class="modal-close-btn" aria-label="Close modal">✕</button>
      </div>
      <div class="grid-2">
        <div class="hierarchy-tight-8">
          <label for="admin-slot-day" class="field-label-sm">Date</label>
          <select id="admin-slot-day" class="form-select">
            ${dateOptions.map(d => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('')}
          </select>
        </div>
        <div class="hierarchy-tight-8">
          <label for="admin-slot-mode" class="field-label-sm">Modality</label>
          <select id="admin-slot-mode" class="form-select">
            <option value="In-Person">🏫 In-Person</option>
            <option value="Online (PUP Meet)">💻 Online</option>
          </select>
        </div>
      </div>
      <div class="hierarchy-tight-8">
        <span class="field-label-sm">Time Windows *</span>
        ${buildMultiTimeChecklist('admin-fac', ['08:00 AM - 08:30 AM', '08:30 AM - 09:00 AM'])}
      </div>
      <div class="divider-top flex-row-end">
        <button type="button" onclick="closeModal()" class="btn btn-neutral">Cancel</button>
        <button id="admin-fac-slot-btn" type="submit" class="btn btn-crimson">Save Faculty Hours</button>
      </div>
    </form>
  `);
}

async function submitAdminCustomizeHours(e, facId) {
  e.preventDefault();
  const fac = APP_STATE.faculty.find(f => f.id === facId);
  if (!fac) return;
  const day = document.getElementById('admin-slot-day').value;
  const mode = document.getElementById('admin-slot-mode').value;
  const times = getSelectedTimesFromChecklist('admin-fac');
  if (!times.length) {
    showToast('Select Time Window(s)', 'Check at least one time window.', 'warning');
    return;
  }
  const btn = document.getElementById('admin-fac-slot-btn');
  await runWithActionLock(`admin:fac-hours:${facId}`, btn, 'Saving...', async () => {
    try {
      const data = await ApiService.request(`/admin/faculty/${encodeURIComponent(facId)}/slots`, {
        method: 'POST',
        body: JSON.stringify({ dates: [day], times, mode, room: fac.office || 'TBA' })
      });
      syncFromServerResponse(data);
      closeModal();
      renderCurrentView();
      showToast('Faculty Hours Updated', `Saved ${times.length} window(s) for ${fac.name}.`, 'success');
    } catch (err) {
      showToast('Update Failed', err.message || 'Unable to customize faculty hours.', 'danger');
    }
  });
}

function renderAdminMasterAppointments() {
  return `
    <div class="glass-panel panel-pad hierarchy-stack-16">
      <div>
        <h2 class="text-xl font-extrabold text-maroon">Master Campus Consultation Log</h2>
        <p class="caption-text text-muted">Complete oversight of all consultation appointments across PUP colleges</p>
      </div>
      <div class="table-scroll">
        <table class="data-table">
          <thead>
            <tr>
              <th>Ref ID</th>
              <th>Student &amp; Group</th>
              <th>Faculty Advisor</th>
              <th>Schedule</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${APP_STATE.appointments.length ? APP_STATE.appointments.map(a => `
              <tr>
                <td class="font-mono text-xs font-bold text-crimson">${escapeHtml(a.id)}</td>
                <td class="font-bold text-gray-dark">${escapeHtml(a.studentName)} (${a.groupMembers ? a.groupMembers.length : 1})</td>
                <td>${escapeHtml(a.facultyName)}</td>
                <td class="caption-text">${escapeHtml(a.date)} • ${escapeHtml(a.time)}</td>
                <td>${renderStatusBadge(a.status)}</td>
              </tr>
            `).join('') : `
              <tr>
                <td colspan="5" class="text-center caption-text text-muted">No consultation appointments recorded across campuses yet.</td>
              </tr>
            `}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderAdminAnnouncements() {
  return `
    <div class="hierarchy-group-24">
      <form onsubmit="publishAdminAnnouncement(event)" class="glass-panel panel-pad hierarchy-stack-16">
        <h3 class="text-lg font-extrabold text-maroon">Publish Official Campus Advisory</h3>
        <div class="grid-3">
          <div class="hierarchy-tight-8 col-span-2-sm">
            <label for="ann-title" class="field-label-sm">Advisory Headline *</label>
            <input id="ann-title" type="text" required placeholder="e.g., Final Defense Consultation Schedule Guidelines" class="form-input" />
          </div>
          <div class="hierarchy-tight-8">
            <label for="ann-audience" class="field-label-sm">Target Audience</label>
            <select id="ann-audience" class="form-select">
              <option value="All Colleges">All Colleges</option>
              <option value="Faculty & Students">Faculty &amp; Students</option>
              <option value="Students Only">Students Only</option>
            </select>
          </div>
        </div>
        <div class="hierarchy-tight-8">
          <label for="ann-body" class="field-label-sm">Advisory Message *</label>
          <textarea id="ann-body" rows="2" required placeholder="Enter official memorandum or scheduling advisory..." class="form-textarea"></textarea>
        </div>
        <div class="flex-row-end">
          ${renderWinCtaButton({
            id: 'ann-publish-btn',
            type: 'submit',
            defaultLabel: '+ Publish Advisory',
            winLabel: '📢 Broadcast Live!',
            extraClasses: 'btn btn-crimson'
          })}
        </div>
      </form>

      <div class="hierarchy-stack-16">
        ${APP_STATE.announcements.length ? APP_STATE.announcements.map(ann => `
          <div class="glass-panel panel-pad hierarchy-tight-8">
            <div class="flex-row-between">
              <span class="badge-pill badge-gold">${escapeHtml(ann.audience)}</span>
              <span class="caption-text text-muted">${escapeHtml(ann.date)}</span>
            </div>
            <h4 class="text-base font-bold text-maroon">${escapeHtml(ann.title)}</h4>
            <p class="text-sm text-gray-mid">${escapeHtml(ann.body)}</p>
          </div>
        `).join('') : `
          <div class="empty-state-box caption-text text-muted">No campus advisories have been published yet.</div>
        `}
      </div>
    </div>
  `;
}

async function publishAdminAnnouncement(e) {
  e.preventDefault();
  const title = document.getElementById('ann-title').value.trim();
  const audience = document.getElementById('ann-audience').value;
  const body = document.getElementById('ann-body').value.trim();
  if (!title || !body) return;

  const btn = document.getElementById('ann-publish-btn');
  await runWithActionLock('admin:announcement', btn, 'Publishing...', async () => {
    try {
      const data = await ApiService.request('/admin/announcements', {
        method: 'POST',
        body: JSON.stringify({ title, audience, body })
      });
      syncFromServerResponse(data);
      renderCurrentView();
      showToast('Advisory Published', `"${title}" is now visible across Sintalaan.`, 'success');
    } catch (err) {
      showToast('Publish Failed', err.message || 'Unable to publish advisory.', 'danger');
    }
  });
}

// =============================================================================
// 9D. SHARED MESSAGING & DOCUMENT REQUESTS
// =============================================================================
function handleChatFileSelect(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  const check = validateUploadFile(file);
  if (!check.valid) {
    input.value = '';
    APP_STATE.pendingChatAttachment = null;
    showToast('Invalid File', check.error, 'danger');
    renderCurrentView();
    return;
  }
  APP_STATE.pendingChatAttachment = { name: file.name, size: check.formattedSize, fileObj: file };
  renderCurrentView();
  showToast('File Ready to Send', `${file.name} attached to message.`, 'info');
}

function handleDocTypePresetChange(val) {
  const customWrap = document.getElementById('doc-custom-title-wrap');
  const customInput = document.getElementById('doc-custom-title');
  const isOther = val === 'Other (Specify Custom Document)';
  if (customWrap) customWrap.classList.toggle('hidden', !isOther);
  if (customInput) customInput.required = isOther;
}

function clearPendingChatAttachment() {
  APP_STATE.pendingChatAttachment = null;
  renderCurrentView();
}

function setChatThreadSearch(val) {
  APP_STATE.chatSearch.threadQuery = val;
  scheduleDebouncedRender();
}

function setChatMessageSearch(val) {
  APP_STATE.chatSearch.messageQuery = val;
  scheduleDebouncedRender();
}

function insertQuickReply(index) {
  const input = document.getElementById('chat-msg-input');
  const template = QUICK_REPLY_TEMPLATES[index];
  if (input && template) {
    input.value = template;
    input.focus();
  }
}

function highlightChatText(text, query) {
  const safeText = escapeHtml(text);
  if (!query) return safeText;
  const safeQuery = escapeHtml(query);
  const escapedRegex = safeQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return safeText.replace(new RegExp(`(${escapedRegex})`, 'gi'), '<mark class="chat-mark">$1</mark>');
}

function openAppointmentChat(aptId) {
  APP_STATE.activeChatAppointmentId = aptId;
  APP_STATE.chatSearch.messageQuery = '';
  navigateTo('messages');
}

function selectChatThread(aptId) {
  APP_STATE.activeChatAppointmentId = aptId;
  APP_STATE.pendingChatAttachment = null;
  APP_STATE.chatSearch.messageQuery = '';
  renderCurrentView();
}

let CHAT_POLL_TIMER = null;

function stopChatPolling() {
  if (CHAT_POLL_TIMER) {
    clearInterval(CHAT_POLL_TIMER);
    CHAT_POLL_TIMER = null;
  }
}

function startChatPolling() {
  stopChatPolling();
  CHAT_POLL_TIMER = setInterval(async () => {
    if (APP_STATE.currentView !== 'messages' || !APP_STATE.activeChatAppointmentId) return;
    const aptId = APP_STATE.activeChatAppointmentId;
    try {
      const data = await ApiService.request(`/appointments/${encodeURIComponent(aptId)}/messages`, { method: 'GET' });
      const incoming = Array.isArray(data) ? data : (Array.isArray(data.messages) ? data.messages : null);
      if (!incoming) return;
      const existing = APP_STATE.messagesByAppointment[aptId] || [];
      const changed =
        incoming.length !== existing.length ||
        (incoming.length && existing.length && incoming[incoming.length - 1].id !== existing[existing.length - 1].id);
      if (changed) {
        APP_STATE.messagesByAppointment[aptId] = incoming;
        renderCurrentView();
      }
    } catch (_) {
      // Silent retry on next 4s tick
    }
  }, 4000);
}

function renderMessagesView(role) {
  const tQuery = APP_STATE.chatSearch.threadQuery.trim().toLowerCase();
  const mQuery = APP_STATE.chatSearch.messageQuery.trim();
  const mQueryLower = mQuery.toLowerCase();
  const userId = APP_STATE.currentUser.id;
  const profId = getActiveProfessorProfile().id;

  const baseThreads = role === 'student'
    ? APP_STATE.appointments.filter(a => a.studentId === userId)
    : APP_STATE.appointments.filter(a => a.facultyId === profId);

  const threads = baseThreads.filter(a => {
    if (!tQuery) return true;
    const msgs = APP_STATE.messagesByAppointment[a.id] || [];
    const matchMsg = msgs.some(m => String(m.text || '').toLowerCase().includes(tQuery) || (m.attachment && String(m.attachment.name || '').toLowerCase().includes(tQuery)));
    return String(a.id || '').toLowerCase().includes(tQuery) ||
      String(a.facultyName || '').toLowerCase().includes(tQuery) ||
      String(a.studentName || '').toLowerCase().includes(tQuery) ||
      String(a.topic || '').toLowerCase().includes(tQuery) ||
      matchMsg;
  });

  const activeId = (threads.find(t => t.id === APP_STATE.activeChatAppointmentId) || threads[0])?.id || '';
  if (activeId) APP_STATE.activeChatAppointmentId = activeId;
  const activeApt = threads.find(t => t.id === activeId);
  const allMessages = activeId ? (APP_STATE.messagesByAppointment[activeId] || []) : [];
  const filteredMessages = !mQueryLower
    ? allMessages
    : allMessages.filter(m => String(m.text || '').toLowerCase().includes(mQueryLower) || (m.attachment && String(m.attachment.name || '').toLowerCase().includes(mQueryLower)));

  return `
    <div class="grid-12">
      <div class="col-span-4 glass-panel panel-pad-sm hierarchy-stack-16">
        <div class="divider-bottom pb-12 hierarchy-tight-8">
          <div class="flex-row-between">
            <h3 class="text-sm font-extrabold text-maroon">Consultation Threads</h3>
            <span class="caption-text font-bold text-gray-soft">${threads.length} / ${baseThreads.length}</span>
          </div>
          <div class="search-input-wrap">
            <input id="chat-thread-search" type="text" value="${escapeHtml(APP_STATE.chatSearch.threadQuery)}" oninput="setChatThreadSearch(this.value)" placeholder="Search advisor, student, topic, file..." class="search-input" />
            <svg class="search-input-icon" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            ${APP_STATE.chatSearch.threadQuery ? `<button type="button" onclick="setChatThreadSearch('')" class="search-clear-btn" aria-label="Clear thread search">✕</button>` : ''}
          </div>
        </div>

        <div class="hierarchy-tight-8 chat-threads-list">
          ${threads.length ? threads.map(t => {
            const isSel = t.id === activeId;
            const lastMsg = (APP_STATE.messagesByAppointment[t.id] || []).slice(-1)[0];
            return `
              <button type="button" onclick="selectChatThread('${escapeHtml(t.id)}')" class="chat-thread-btn ${isSel ? 'is-active' : ''}">
                <div class="flex-row-between">
                  <span class="font-mono caption-text font-bold text-crimson">${escapeHtml(t.id)}</span>
                  ${renderStatusBadge(t.status)}
                </div>
                <p class="text-xs font-bold text-gray-dark mt-4 truncate">${escapeHtml(role === 'student' ? t.facultyName : t.studentName)}</p>
                <p class="caption-text text-muted truncate">${escapeHtml(t.topic)}</p>
                ${lastMsg ? `<p class="caption-text text-gray-soft truncate mt-4">💬 ${escapeHtml(lastMsg.text)}</p>` : ''}
              </button>
            `;
          }).join('') : `
            <div class="empty-state-box caption-text text-muted">${baseThreads.length ? 'No consultation threads match your search.' : 'No consultation threads available yet.'}</div>
          `}
        </div>
      </div>

      <div class="col-span-8 glass-panel chat-pane">
        ${activeApt ? `
          <div class="chat-pane-header">
            <div>
              <span class="caption-text font-bold text-crimson uppercase">${escapeHtml(activeApt.id)} • ${escapeHtml(activeApt.date)} (${escapeHtml(activeApt.time)})</span>
              <h3 class="text-base font-extrabold text-maroon">${escapeHtml(role === 'student' ? activeApt.facultyName : activeApt.studentName)}</h3>
            </div>
            <div class="flex-row-start">
              <div class="search-input-wrap w-search-sm">
                <input id="chat-msg-search" type="text" value="${escapeHtml(APP_STATE.chatSearch.messageQuery)}" oninput="setChatMessageSearch(this.value)" placeholder="Search in chat..." class="search-input" />
                <svg class="search-input-icon" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                ${APP_STATE.chatSearch.messageQuery ? `<button type="button" onclick="setChatMessageSearch('')" class="search-clear-btn" aria-label="Clear chat search">✕</button>` : ''}
              </div>
              <button type="button" onclick="openAppointmentDetailsModal('${escapeHtml(activeApt.id)}')" class="btn btn-sm btn-outline shrink-0">View Slip</button>
            </div>
          </div>

          ${mQueryLower ? `
            <div class="chat-filter-bar flex-row-between caption-text">
              <span class="font-bold text-amber">🔍 Showing ${filteredMessages.length} of ${allMessages.length} messages matching “${escapeHtml(mQuery)}”</span>
              <button type="button" onclick="setChatMessageSearch('')" class="link-btn">Reset Filter</button>
            </div>
          ` : ''}

          <div class="chat-messages-scroll hierarchy-stack-16">
            ${filteredMessages.length ? filteredMessages.map(m => {
              const isMine = m.senderRole === role;
              return `
                <div class="chat-msg-row ${isMine ? 'is-mine' : 'is-theirs'}">
                  <div class="chat-bubble ${isMine ? 'is-mine' : 'is-theirs'}">
                    <div class="caption-text font-bold ${isMine ? 'text-amber-light' : 'text-crimson'} mb-4">${escapeHtml(m.senderName)} • ${escapeHtml(m.time)}</div>
                    <p>${highlightChatText(m.text, mQuery)}</p>
                    ${m.attachment ? `
                      <div class="chat-attachment-chip ${isMine ? 'is-mine' : 'is-theirs'}">
                        <span class="truncate">📎 ${highlightChatText(m.attachment.name, mQuery)}</span>
                        <span class="font-mono shrink-0">${escapeHtml(m.attachment.size)}</span>
                      </div>
                    ` : ''}
                  </div>
                </div>
              `;
            }).join('') : `
              <div class="empty-state-box caption-text text-muted">${mQueryLower ? `No messages or attachments match “${escapeHtml(mQuery)}”.` : 'No messages in this consultation thread yet.'}</div>
            `}
          </div>

          <form onsubmit="sendConsultationMessage(event, '${escapeHtml(activeApt.id)}')" class="chat-composer hierarchy-tight-8">
            <div class="flex-row-start">
              ${QUICK_REPLY_TEMPLATES.map((tpl, idx) => `
                <button type="button" onclick="insertQuickReply(${idx})" class="btn btn-sm btn-neutral">“${escapeHtml(tpl)}”</button>
              `).join('')}
            </div>

            ${APP_STATE.pendingChatAttachment ? `
              <div class="info-card-white flex-row-between text-xs">
                <span class="font-bold text-maroon truncate">📎 Ready to send: ${escapeHtml(APP_STATE.pendingChatAttachment.name)} (${escapeHtml(APP_STATE.pendingChatAttachment.size)})</span>
                <button type="button" onclick="clearPendingChatAttachment()" class="link-btn text-danger shrink-0">Remove ✕</button>
              </div>
            ` : ''}

            <div class="flex-row-start">
              <label title="Attach PDF, DOCX, or Image" class="btn btn-rose shrink-0">
                📎 Attach File
                <input type="file" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" onchange="handleChatFileSelect(this)" class="hidden" />
              </label>
              <input id="chat-msg-input" type="text" placeholder="Type message or attach a manuscript/form..." class="form-input flex-1" />
              ${renderWinCtaButton({
                id: 'chat-send-btn',
                type: 'submit',
                defaultLabel: 'Send →',
                winLabel: '📨 Sent!',
                extraClasses: 'btn btn-crimson shrink-0'
              })}
            </div>
          </form>
        ` : `<div class="panel-pad text-center text-sm text-muted">Select or book a consultation to start messaging.</div>`}
      </div>
    </div>
  `;
}

async function sendConsultationMessage(e, aptId) {
  e.preventDefault();
  const input = document.getElementById('chat-msg-input');
  const text = input ? input.value.trim() : '';
  const attachment = APP_STATE.pendingChatAttachment;
  if (!text && !attachment) return;

  if (attachment && attachment.fileObj) {
    const check = validateUploadFile(attachment.fileObj);
    if (!check.valid) {
      showToast('Invalid Attachment', check.error, 'danger');
      return;
    }
  }

  const btn = document.getElementById('chat-send-btn');
  await runWithActionLock(`chat:send:${aptId}`, btn, 'Sending...', async () => {
    try {
      const formData = new FormData();
      formData.append('text', text || `Uploaded attachment: ${attachment.name}`);
      if (attachment && attachment.fileObj) {
        formData.append('attachment', attachment.fileObj);
      }

      const data = await ApiService.request(`/appointments/${encodeURIComponent(aptId)}/messages`, {
        method: 'POST',
        body: formData
      });
      syncFromServerResponse(data);
      APP_STATE.pendingChatAttachment = null;
      renderCurrentView();
      if (attachment) showToast('File Shared', `Sent ${attachment.name} in consultation thread.`, 'success');
    } catch (err) {
      showToast('Message Failed', err.message || 'Unable to send message.', 'danger');
    }
  });
}

function renderDocumentsView(role) {
  return `
    <div class="hierarchy-group-24">
      ${role === 'student' ? `
        <form onsubmit="submitDocumentRequest(event)" class="glass-panel panel-pad hierarchy-stack-16">
          <div>
            <h3 class="text-lg font-extrabold text-maroon">Request Academic Document Sign-Off</h3>
            <p class="caption-text text-muted mt-4">Choose a common PUP sign-off document below or select “Other” to enter a custom title.</p>
          </div>
          <div class="grid-2">
            <div class="hierarchy-tight-8">
              <label for="doc-type-preset" class="field-label-sm">Document Type / Form *</label>
              <select id="doc-type-preset" onchange="handleDocTypePresetChange(this.value)" class="form-select">
                ${DOCUMENT_TYPE_PRESETS.map(p => `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`).join('')}
              </select>
              <div id="doc-custom-title-wrap" class="hidden mt-8">
                <input id="doc-custom-title" type="text" placeholder="Enter your custom document title (e.g., Shifting Form / Leave of Absence)..." class="form-input" />
              </div>
            </div>
            <div class="hierarchy-tight-8">
              <label for="doc-faculty" class="field-label-sm">Signatory Faculty Advisor *</label>
              <select id="doc-faculty" class="form-select" ${APP_STATE.faculty.length ? '' : 'disabled'}>
                ${APP_STATE.faculty.length
                  ? APP_STATE.faculty.map(f => `<option value="${escapeHtml(f.name)}">${escapeHtml(f.name)} (${escapeHtml(f.college)})</option>`).join('')
                  : `<option value="">No faculty available</option>`}
              </select>
            </div>
          </div>
          <div class="flex-row-end">
            ${renderWinCtaButton({
              id: 'doc-req-submit-btn',
              type: 'submit',
              defaultLabel: '+ Submit Document Request',
              winLabel: '📄 Sent for Sign-Off!',
              extraClasses: 'btn btn-crimson',
              disabled: !APP_STATE.faculty.length
            })}
          </div>
        </form>
      ` : ''}

      <div class="glass-panel panel-pad hierarchy-stack-16">
        <h3 class="text-lg font-extrabold text-maroon">${role === 'student' ? 'My Document Tracking' : 'Student Endorsements & Clearances Queue'}</h3>
        <div class="hierarchy-stack-16">
          ${APP_STATE.documents.length ? APP_STATE.documents.map(doc => `
            <div class="glass-subpanel panel-pad-sm flex-row-between">
              <div class="hierarchy-tight-8">
                <div class="flex-row-start">
                  <span class="font-mono caption-text font-bold text-crimson">${escapeHtml(doc.id)}</span>
                  ${renderStatusBadge(doc.status)}
                </div>
                <h4 class="text-sm font-bold text-gray-dark">${escapeHtml(doc.title)}</h4>
                <p class="caption-text text-muted">${escapeHtml(doc.studentName)} • Signatory: ${escapeHtml(doc.facultyName)} • ${escapeHtml(doc.submittedAt)}</p>
              </div>
              ${role === 'professor' && doc.status !== 'Released' ? `
                <button type="button" onclick="advanceDocumentStatus('${escapeHtml(doc.id)}', this)" class="btn btn-emerald shrink-0">
                  ${doc.status === 'Under Faculty Review' ? 'Mark Ready for Pickup' : 'Mark Released ✓'}
                </button>
              ` : ''}
            </div>
          `).join('') : `
            <div class="empty-state-box caption-text text-muted">No document sign-off requests recorded yet.</div>
          `}
        </div>
      </div>
    </div>
  `;
}

async function submitDocumentRequest(e) {
  e.preventDefault();
  const preset = document.getElementById('doc-type-preset').value;
  const customInput = document.getElementById('doc-custom-title');
  const title = preset === 'Other (Specify Custom Document)'
    ? (customInput ? customInput.value.trim() : '')
    : preset;
  const facultyName = document.getElementById('doc-faculty').value;
  if (!title || !facultyName) {
    showToast('Document Title Required', 'Please select or enter the document title to request.', 'warning');
    return;
  }

  const btn = document.getElementById('doc-req-submit-btn');
  await runWithActionLock('docs:submit', btn, 'Submitting...', async () => {
    try {
      const data = await ApiService.request('/documents', {
        method: 'POST',
        body: JSON.stringify({ title, facultyName })
      });
      syncFromServerResponse(data);
      renderNotifications();
      renderCurrentView();
      showToast('Document Request Logged', `${title} sent to ${facultyName}.`, 'success');
    } catch (err) {
      showToast('Request Failed', err.message || 'Unable to submit document request.', 'danger');
    }
  });
}

async function advanceDocumentStatus(docId, btnEl) {
  const doc = APP_STATE.documents.find(d => d.id === docId);
  if (!doc) return;
  const nextStatus = doc.status === 'Under Faculty Review' ? 'Ready for Pickup' : 'Released';

  await runWithActionLock(`docs:advance:${docId}`, btnEl, 'Updating...', async () => {
    try {
      const data = await ApiService.request(`/documents/${encodeURIComponent(docId)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus })
      });
      syncFromServerResponse(data);
      renderNotifications();
      renderCurrentView();
      showToast('Document Updated', `${doc.id} is now ${nextStatus}.`, 'success');
    } catch (err) {
      showToast('Update Failed', err.message || 'Unable to update document status.', 'danger');
    }
  });
}

// =============================================================================
// 10. INSTITUTIONAL ABOUT & HELP CENTER PAGES
// =============================================================================
function renderAboutView() {
  return `
    <div class="hierarchy-group-24">
      <div class="pup-hero-gradient panel-pad-lg">
        <span class="badge-pill badge-gold">Polytechnic University of the Philippines • OVPAA</span>
        <h2 class="text-2xl font-black mt-8">About Sintalaan</h2>
        <p class="text-sm text-rose-light mt-8">
          Sintalaan (Sintang Paaralan + Talaan) is the official Student-Faculty Consultation &amp; Appointment Scheduling System of PUP Sta. Mesa, designed to eliminate hallway waiting lines, streamline thesis &amp; OJT advising, and maintain verifiable academic consultation records.
        </p>
      </div>
      <div class="grid-3">
        <div class="glass-panel panel-pad hierarchy-tight-8">
          <h3 class="text-base font-extrabold text-maroon">Dynamic Multi-Slot Calendar</h3>
          <p class="text-xs text-gray-mid">Supports any semester date, year navigation, recurring weekly office hours, and multi-window student booking.</p>
        </div>
        <div class="glass-panel panel-pad hierarchy-tight-8">
          <h3 class="text-base font-extrabold text-maroon">Group &amp; Thesis Rosters</h3>
          <p class="text-xs text-gray-mid">Enables capstone and research groups to register all attending members under a single consultation appointment.</p>
        </div>
        <div class="glass-panel panel-pad hierarchy-tight-8">
          <h3 class="text-base font-extrabold text-maroon">Signed Advising Archive</h3>
          <p class="text-xs text-gray-mid">Preserves faculty post-consultation takeaways, action items, and document clearances in a searchable history.</p>
        </div>
      </div>
    </div>
  `;
}

function setHelpSearch(val) {
  APP_STATE.helpFilter.query = val;
  scheduleDebouncedRender();
}

function setPublicHelpSearch(val) {
  APP_STATE.publicHelpQuery = val;
  const mainInput = document.getElementById('public-help-search');
  const headerInput = document.getElementById('public-help-header-search');
  if (mainInput && mainInput.value !== val) mainInput.value = val;
  if (headerInput && headerInput.value !== val) headerInput.value = val;
  renderPublicHelpFaqs();
}

function filterPublicHelpByTopic(topic) {
  setPublicHelpSearch(topic || '');
  const section = document.getElementById('public-help-faq-section');
  if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderPublicHelpFaqs() {
  const container = document.getElementById('public-help-faq-grid');
  if (!container) return;
  const q = APP_STATE.publicHelpQuery.trim().toLowerCase();
  const clearBtn = document.getElementById('public-help-clear-btn');
  const countEl = document.getElementById('public-help-result-count');
  if (clearBtn) clearBtn.classList.toggle('hidden', !q);

  const filtered = SINTALAAN_FAQS.filter(item =>
    !q || item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q) || item.topic.toLowerCase().includes(q)
  );

  if (countEl) {
    if (q) {
      countEl.textContent = `Showing ${filtered.length} result${filtered.length === 1 ? '' : 's'} for “${APP_STATE.publicHelpQuery.trim()}”`;
      countEl.classList.remove('hidden');
    } else {
      countEl.classList.add('hidden');
    }
  }

  container.innerHTML = filtered.length ? filtered.map(f => `
    <article class="public-faq-item">
      <h3 class="public-faq-q">${escapeHtml(f.q)}</h3>
      <p class="public-faq-a">${escapeHtml(f.a)}</p>
    </article>
  `).join('') : `
    <div class="public-help-empty text-sm text-muted">No help articles match “${escapeHtml(APP_STATE.publicHelpQuery)}”. Try searching for “group”, “Gmail”, “slots”, or “PDF”.</div>
  `;
}

function renderHelpView() {
  const q = APP_STATE.helpFilter.query.trim().toLowerCase();
  const filtered = SINTALAAN_FAQS.filter(item => !q || item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q));
  return `
    <div class="hierarchy-group-24">
      <div class="glass-panel panel-pad hierarchy-stack-16">
        <div>
          <h2 class="text-xl font-extrabold text-maroon">Help Center &amp; Frequently Asked Questions</h2>
          <p class="caption-text text-muted mt-4">Search guidelines for multi-slot booking, group rosters, file attachments, and calendar management.</p>
        </div>
        <div class="search-input-wrap">
          <input id="help-faq-search" type="text" value="${escapeHtml(APP_STATE.helpFilter.query)}" oninput="setHelpSearch(this.value)" placeholder="Search help topics (e.g., group members, repeat weekly, Gmail, attachments)..." class="search-input" />
          <svg class="search-input-icon" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        </div>
      </div>

      <div class="hierarchy-stack-16">
        ${filtered.length ? filtered.map((f, idx) => `
          <details ${idx === 0 ? 'open' : ''} class="frosted-accordion glass-panel panel-pad-sm">
            <summary class="flex-row-between text-sm font-bold text-maroon">
              <span>${escapeHtml(f.q)}</span>
              <svg class="accordion-chevron icon-sm shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/></svg>
            </summary>
            <p class="mt-12 text-xs text-gray-mid">${escapeHtml(f.a)}</p>
          </details>
        `).join('') : `<div class="empty-state-box text-sm text-muted">No FAQ articles match “${escapeHtml(APP_STATE.helpFilter.query)}”.</div>`}
      </div>
    </div>
  `;
}

// =============================================================================
// 11. INITIALIZATION (RESTORE SERVER SESSION OR START ON PUBLIC LANDING)
// =============================================================================
function applyTheme(theme) {
  const next = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);
  const icon = document.getElementById('theme-toggle-icon');
  if (icon) icon.textContent = next === 'dark' ? '☀️' : '🌙';
}

function toggleTheme() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const next = isDark ? 'light' : 'dark';
  applyTheme(next);
  try { localStorage.setItem('sintalaan_theme', next); } catch {}
}

function hideAppLoader() {
  const loader = document.getElementById('app-loader');
  if (loader) loader.classList.add('hidden');
}

(async function initSintalaanApp() {
  try {
    const savedTheme = localStorage.getItem('sintalaan_theme');
    if (savedTheme) applyTheme(savedTheme);
  } catch {}

  try {
    const session = await ApiService.getSession();
    if (session && session.user) {
      await applyAuthenticatedSession(session.user);
      return;
    }
  } catch {
    ApiService.setToken(null);
  } finally {
    hideAppLoader();
  }
  showPublicView('home');
})();