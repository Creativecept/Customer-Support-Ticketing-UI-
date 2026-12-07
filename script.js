/* 1. State and shared utilities */
const $ = (id) => document.getElementById(id);
const statuses = ['Open', 'In Progress', 'Resolved', 'Closed'];
const priorities = ['Low', 'Medium', 'High', 'Urgent'];
const categories = ['Technical', 'Billing', 'General', 'Feature Request'];
const agents = ['Unassigned', 'Alex Chen', 'Emma Wilson'];
const storageKey = 'simra-tickets-v1';
const clone = () => JSON.parse(JSON.stringify(initialTickets));

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    $('notice').textContent = 'Browser storage is unavailable; changes are temporary.';
  }
}

let tickets = read(storageKey, clone());
if (!Array.isArray(tickets)) tickets = clone();
let selectedId = tickets[0]?.id;
const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));
const e = escapeHTML;
const latest = (ticket) => ticket.messages[ticket.messages.length - 1];
const messageCount = (ticket) => ticket.originalCount + ticket.messages.length - 1;

/* 2. Reusable UI components */
const iconPaths = {
  "plus": "<path d=\"M12 5v14M5 12h14\"/>",
  "moon": "<path d=\"M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z\"/>",
  "sun": "<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2\"/>",
  "search": "<circle cx=\"10.5\" cy=\"10.5\" r=\"6.5\"/><path d=\"m16 16 5 5\"/>",
  "refresh": "<path d=\"M20 7v5h-5M4 17v-5h5M5 10a7 7 0 0 1 12-5l3 7M19 14a7 7 0 0 1-12 5l-3-7\"/>",
  "inbox": "<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 13h5l2 3h4l2-3h5\"/>",
  "alert": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v6m0 3h.01\"/>",
  "clock": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/>",
  "check": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"m8 12 3 3 5-6\"/>",
  "chat": "<path d=\"M21 11a8 8 0 0 1-8 8H5l1-4a8 8 0 1 1 15-4Z\"/>",
  "send": "<path d=\"m3 3 18 9-18 9 4-9-4-9Zm4 9h14\"/>",
  "back": "<path d=\"m12 5-7 7 7 7M5 12h15\"/>",
  "user": "<circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21v-2a8 8 0 0 1 16 0v2\"/>",
  "tag": "<path d=\"M3 3h8l10 10-8 8L3 11V3Z\"/><circle cx=\"7.5\" cy=\"7.5\" r=\"1\"/>",
  "close": "<path d=\"m6 6 12 12M18 6 6 18\"/>"
};

function icon(name) {
  return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${iconPaths[name] || ""}</svg>`;
}

function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();
}

function options(values, current, allLabel = '') {
  const items = allLabel ? [['', allLabel], ...values.map(v => [v, v])] : values.map(v => [v, v]);
  return items.map(([value, label]) => `
    <option value="${e(value)}" ${value === current ? 'selected' : ''}>${e(label)}</option>
  `).join('');
}

function statButton(label, status, count) {
  return `
    <button class="stat" data-status="${e(status)}" aria-pressed="${$('status-filter').value === status}">
      <span class="stat-top"><span>${e(label)}</span><span class="stat-symbol">${icon(({ Open: "alert", "In Progress": "clock", Resolved: "check" })[status] || "inbox")}</span></span>
      <strong>${count}</strong>
    </button>
  `;
}

function ticketRow(ticket) {
  return `
    <button class="ticket" data-id="${e(ticket.id)}" aria-pressed="${ticket.id === selectedId}">
      <span class="ticket-meta">
        <span>${e(ticket.id)} · ${e(ticket.updated)}</span>
        <span class="priority priority-${e(ticket.priority.toLowerCase())}">${e(ticket.priority)}</span>
      </span>
      <span class="ticket-title">${e(ticket.title)}</span>
      <span class="ticket-meta"><span class="inline-meta"><span class="avatar small">${e(initials(ticket.name))}</span>${e(ticket.name)}</span><span class="status status-${e(ticket.status.toLowerCase().replaceAll(' ', '-'))}">${e(ticket.status)}</span></span>
      <span class="preview">${e(latest(ticket).text)}</span>
      <span class="ticket-meta"><span class="inline-meta">${icon("tag")}${e(ticket.category)}</span><span class="inline-meta">${icon("chat")}${messageCount(ticket)} messages</span></span>
    </button>
  `;
}

function messageItem(message) {
  const author = message.author.replace(/^[^\p{L}]+/u, '');
  const isAgent = author.startsWith('Agent');
  const name = author.split('•').pop().trim();
  return `
    <article class="chat-row ${isAgent ? 'outgoing' : 'incoming'}">
      <span class="avatar chat-avatar" aria-hidden="true">${e(initials(name))}</span>
      <div class="chat-content">
        <div class="chat-meta">
          <strong>${e(name)}</strong>
          <span>${isAgent ? 'Agent' : 'Customer'}</span>
          <time>${e(message.time)}</time>
        </div>
        <div class="message"><p>${e(message.text)}</p></div>
      </div>
    </article>
  `;
}

/* 3. Filtering and rendering */
function filteredTickets() {
  const query = $('search').value.trim().toLowerCase();
  return tickets.filter(ticket => {
    const text = [ticket.id, ticket.title, ticket.name, ticket.email, ...ticket.tags].join(' ').toLowerCase();
    return text.includes(query)
      && (!$('status-filter').value || ticket.status === $('status-filter').value)
      && (!$('priority-filter').value || ticket.priority === $('priority-filter').value)
      && (!$('category-filter').value || ticket.category === $('category-filter').value);
  }).sort((a, b) => {
    if ($('sort').value === 'priority') return priorities.indexOf(b.priority) - priorities.indexOf(a.priority);
    if ($('sort').value === 'created') return b.order - a.order;
    return b.changed - a.changed || parseInt(b.updated.split(' ')[1]) - parseInt(a.updated.split(' ')[1]) || a.order - b.order;
  });
}

function renderDetail(ticket) {
  if (!ticket) {
    $('detail').innerHTML = '<p class="empty">Select a ticket to view its conversation.</p>';
    $('workspace').classList.remove('show-detail');
    return;
  }
  $('detail').innerHTML = `
    <div class="detail-heading">
      <div>
        <button id="back" type="button">${icon("back")} Back to inbox</button>
        <p class="eyebrow">${e(ticket.id)} · ${e(ticket.category)}</p>
        <h2>${e(ticket.title)}</h2>
        <div class="customer-line"><span class="avatar">${e(initials(ticket.name))}</span><div><strong>${e(ticket.name)}</strong><p class="muted">${e(ticket.email)}</p></div></div>
        <p class="muted">${ticket.tags.map(e).join(' · ')}</p>
      </div>
    </div>
    <div class="properties">
      <label class="field">Status<select data-property="status">${options(statuses, ticket.status)}</select></label>
      <label class="field">Priority<select data-property="priority">${options(priorities, ticket.priority)}</select></label>
      <label class="field">Assigned agent<select data-property="assignee">${options(agents, ticket.assignee)}</select></label>
    </div>
    <div class="conversation">
      <h3 class="inline-meta">${icon("chat")} Conversation</h3>
      <p class="muted">${ticket.originalCount > 1 ? 'Only the last original message was supplied. Earlier messages are not available.' : 'Available conversation history.'}</p>
      <div class="chat-thread">${ticket.messages.map(messageItem).join('')}</div>
    </div>
    <form id="reply-form" class="reply-form">
      <label class="field">Reply as Alex Chen<textarea name="reply" rows="4" required maxlength="4000" placeholder="Write a reply..."></textarea></label>
      <div class="reply-actions"><span class="muted">Saved locally only</span><button class="primary" type="submit">${icon("send")} Save demo reply</button></div>
    </form>
  `;
}

function render() {
  const visible = filteredTickets();
  if (!visible.some(t => t.id === selectedId)) selectedId = visible[0]?.id;
  $('stats').innerHTML = [['Total tickets', ''], ['Open', 'Open'], ['In progress', 'In Progress'], ['Resolved', 'Resolved']]
    .map(([label, status]) => statButton(label, status, tickets.filter(t => !status || t.status === status).length)).join('');
  $('count').textContent = `(${visible.length} of ${tickets.length})`;
  $('tickets').innerHTML = visible.map(ticketRow).join('') || '<p class="empty">No matching tickets. Try clearing the filters.</p>';
  renderDetail(visible.find(t => t.id === selectedId));
}

/* 4. Ticket management and persistence */
function updateTicket(ticket, changes, notice) {
  Object.assign(ticket, changes, { changed: Date.now(), updated: 'Just now' });
  $('notice').textContent = notice;
  write(storageKey, tickets);
  render();
}

function clearFilters() {
  $('search').value = '';
  for (const id of ['status-filter', 'priority-filter', 'category-filter']) $(id).value = '';
  $('sort').value = 'updated';
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $('theme').innerHTML = theme === 'dark' ? `${icon('sun')} Light mode` : `${icon('moon')} Dark mode`;
  write('simra-theme', theme);
}

/* 5. Event delegation and form handlers */
$('status-filter').innerHTML = options(statuses, '', 'All statuses');
$('priority-filter').innerHTML = options(priorities, '', 'All priorities');
$('category-filter').innerHTML = options(categories, '', 'All categories');
$('new-priority').innerHTML = options(priorities, 'Medium');
$('new-category').innerHTML = options(categories, 'General');
$('search').addEventListener('input', render);
for (const id of ['status-filter', 'priority-filter', 'category-filter', 'sort']) {
  $(id).addEventListener('change', render);
}
$('reset').addEventListener('click', () => {
  clearFilters();
  render();
});
$('stats').addEventListener('click', event => {
  const button = event.target.closest('[data-status]');
  if (!button) return;
  $('status-filter').value = button.dataset.status;
  $('workspace').classList.remove('show-detail');
  render();
  [...$('stats').querySelectorAll('button')].find(b => b.dataset.status === button.dataset.status)?.focus();
});
$('tickets').addEventListener('click', event => {
  const button = event.target.closest('[data-id]');
  if (!button) return;
  selectedId = button.dataset.id;
  $('workspace').classList.add('show-detail');
  render();
  if (window.innerWidth < 1024) $('back')?.focus();
  else [...$('tickets').querySelectorAll('button')].find(b => b.dataset.id === selectedId)?.focus();
});
$('detail').addEventListener('click', event => {
  if (!event.target.closest('#back')) return;
  $('workspace').classList.remove('show-detail');
  [...$('tickets').querySelectorAll('button')].find(b => b.dataset.id === selectedId)?.focus();
});
$('detail').addEventListener('change', event => {
  const property = event.target.dataset.property;
  const ticket = tickets.find(t => t.id === selectedId);
  if (!ticket || !['status', 'priority', 'assignee'].includes(property)) return;
  updateTicket(ticket, { [property]: event.target.value }, `${ticket.id} updated.`);
  $('detail').querySelector(`[data-property="${property}"]`)?.focus();
});
$('detail').addEventListener('submit', event => {
  if (event.target.id !== 'reply-form') return;
  event.preventDefault();
  const ticket = tickets.find(t => t.id === selectedId);
  const text = new FormData(event.target).get('reply').trim();
  if (!ticket || !text) return;
  updateTicket(ticket, { messages: [...ticket.messages, { author: 'Agent • Alex Chen', text, time: new Date().toLocaleString() }] }, 'Demo reply saved. No message sent externally.');
  $('detail').querySelector('textarea')?.focus();
});
$('new-ticket').addEventListener('click', () => $('dialog').showModal());
$('cancel').addEventListener('click', () => $('dialog').close());
$('create-form').addEventListener('submit', event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.target));
  if (!data.title.trim() || !data.name.trim() || !data.message.trim()) return;
  const next = Math.max(0, ...tickets.map(t => Number(t.id.split('-')[1]))) + 1;
  const ticket = {
    id: `TKT-${String(next).padStart(3, '0')}`,
    title: data.title.trim(),
    name: data.name.trim(),
    email: data.email.trim(),
    priority: data.priority,
    category: data.category,
    status: 'Open',
    assignee: 'Unassigned',
    tags: [],
    messages: [{ author: `Customer • ${data.name.trim()}`, text: data.message.trim(), time: new Date().toLocaleString() }],
    originalCount: 1,
    updated: 'Just now',
    order: Math.max(0, ...tickets.map(t => t.order)) + 1,
    changed: Date.now()
  };
  tickets.push(ticket);
  selectedId = ticket.id;
  clearFilters();
  $('workspace').classList.add('show-detail');
  $('dialog').close();
  event.target.reset();
  updateTicket(ticket, {}, `${ticket.id} created.`);
});
$('restore').addEventListener('click', () => {
  if (!confirm('Restore the original five tickets? Local changes will be lost.')) return;
  tickets = clone();
  selectedId = tickets[0]?.id;
  clearFilters();
  $('workspace').classList.remove('show-detail');
  $('notice').textContent = 'Original demo data restored.';
  write(storageKey, tickets);
  render();
});
$('theme').addEventListener('click', () => applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));

/* 6. Application startup */
applyTheme(read('simra-theme', 'light') === 'dark' ? 'dark' : 'light');
render();
