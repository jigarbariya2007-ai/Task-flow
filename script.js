/* TaskFlow - Week 3: Saving tasks and importing starter data */

// ---------- Constants ----------
const STORAGE_KEY = 'taskflow.tasks.v1';
const COLUMNS = ['todo', 'doing', 'done'];
const COLUMN_NAMES = { todo: 'To Do', doing: 'In Progress', done: 'Done' };
const TAG_CLASS = { Design: 'tag-design', Development: 'tag-dev', Content: 'tag-content' };
const MAX_IMPORT_BYTES = 1024 * 1024; // 1 MB

// Same data as starter-data.json, kept here so it also works when the page is opened from a file
const STARTER_TASKS = [
  {
    "title": "Sketch the homepage wireframe",
    "desc": "Header, hero and three feature blocks on paper first.",
    "column": "todo",
    "tag": "Design",
    "due": "2026-12-19"
  },
  {
    "title": "Write the product description",
    "desc": "Keep it under 80 words and use plain language.",
    "column": "todo",
    "tag": "Content",
    "due": "2026-12-21"
  },
  {
    "title": "Plan the footer links",
    "desc": "About, contact and social media links.",
    "column": "todo",
    "tag": "Content",
    "due": "2026-12-22"
  },
  {
    "title": "Build the navigation bar",
    "desc": "Flexbox layout with a menu that collapses on mobile.",
    "column": "doing",
    "tag": "Development",
    "due": "2026-12-20"
  },
  {
    "title": "Pick a colour palette",
    "desc": "Four colours with enough contrast for text.",
    "column": "doing",
    "tag": "Design",
    "due": "2026-12-20"
  },
  {
    "title": "Set up the project folder",
    "desc": "index.html, style.css and a Git repository.",
    "column": "done",
    "tag": "Development",
    "due": "2026-12-15"
  },
  {
    "title": "Collect reference websites",
    "desc": "Five Kanban boards saved for inspiration.",
    "column": "done",
    "tag": "Content",
    "due": "2026-12-16"
  }
];

// ---------- State ----------
let tasks = [];
let nextId = 1;
let searchText = '';

// ---------- Element references ----------
const dialog = document.getElementById('add-dialog');
const form = document.getElementById('task-form');
const columnSelect = document.getElementById('column-select');
const searchInput = document.getElementById('search');
const importFile = document.getElementById('import-file');
const saveStatus = document.getElementById('save-status');
const toast = document.getElementById('toast');

// ---------- Cleaning (never trust loaded or imported data) ----------
function cleanTask(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const title = typeof raw.title === 'string' ? raw.title.trim().slice(0, 120) : '';
  if (!title) return null;
  return {
    id: 0,
    title,
    desc: typeof raw.desc === 'string' ? raw.desc.trim().slice(0, 300) : '',
    column: COLUMNS.includes(raw.column) ? raw.column : 'todo',
    tag: Object.prototype.hasOwnProperty.call(TAG_CLASS, raw.tag) ? raw.tag : 'Development',
    due: typeof raw.due === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.due) ? raw.due : '',
  };
}

function cleanList(list) {
  const cleaned = list.map(cleanTask).filter(Boolean);
  return { cleaned, skipped: list.length - cleaned.length };
}

function giveIds(list) {
  list.forEach(t => { t.id = nextId++; });
  return list;
}

// ---------- Saving and loading (localStorage) ----------
function showToast(message, isError = false) {
  toast.textContent = message;
  toast.classList.toggle('is-error', isError);
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 3200);
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    const time = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    saveStatus.textContent = `Saved in this browser at ${time}`;
    saveStatus.classList.remove('is-error');
    return true;
  } catch (err) {
    saveStatus.textContent = 'Could not save. Changes will be lost on refresh.';
    saveStatus.classList.add('is-error');
    return false;
  }
}

// Returns an array of tasks, or null when nothing usable is saved
function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return cleanList(parsed).cleaned;
  } catch (err) {
    return null;
  }
}

function init() {
  nextId = 1;
  const saved = loadTasks();
  if (saved) {
    tasks = giveIds(saved);
  } else {
    // First visit (or damaged data): start with the starter data
    tasks = giveIds(cleanList(STARTER_TASKS).cleaned);
    saveTasks();
  }
  render();
}

// ---------- Core actions ----------
function addTask({ title, desc, column, tag, due }) {
  const task = cleanTask({ title, desc, column, tag, due });
  if (!task) return;
  task.id = nextId++;
  tasks.push(task);
  saveTasks();
  render();
}

function moveTask(id, direction) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  const index = COLUMNS.indexOf(task.column) + direction;
  if (index < 0 || index >= COLUMNS.length) return;
  task.column = COLUMNS[index];
  saveTasks();
  render();
}

function deleteTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  if (!confirm(`Delete "${task.title}"?`)) return;
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  render();
}

// ---------- Data tools ----------
function loadStarterData() {
  if (tasks.length && !confirm('Replace all current tasks with the starter data?')) return;
  nextId = 1;
  tasks = giveIds(cleanList(STARTER_TASKS).cleaned);
  saveTasks();
  render();
  showToast(`Loaded ${tasks.length} starter tasks`);
}

function clearAll() {
  if (!tasks.length) { showToast('The board is already empty'); return; }
  if (!confirm('Delete ALL tasks? This cannot be undone.')) return;
  tasks = [];
  saveTasks();
  render();
  showToast('All tasks cleared');
}

function exportTasks() {
  if (!tasks.length) { showToast('Nothing to export yet', true); return; }
  const data = tasks.map(({ title, desc, column, tag, due }) => ({ title, desc, column, tag, due }));
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'taskflow-tasks.json';
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast(`Exported ${data.length} tasks`);
}

async function importTasks(file) {
  if (!file) return;
  if (file.size > MAX_IMPORT_BYTES) { showToast('That file is too big (1 MB max)', true); return; }
  try {
    const parsed = JSON.parse(await file.text());
    const list = Array.isArray(parsed) ? parsed : parsed && Array.isArray(parsed.tasks) ? parsed.tasks : null;
    if (!list) throw new Error('Not a task list');
    const { cleaned, skipped } = cleanList(list);
    if (!cleaned.length) { showToast('No valid tasks found in that file', true); return; }
    tasks.push(...giveIds(cleaned));
    saveTasks();
    render();
    showToast(`Imported ${cleaned.length} tasks` + (skipped ? ` (${skipped} skipped)` : ''));
  } catch (err) {
    showToast('Could not read that file. Please choose a valid JSON file.', true);
  }
}

// ---------- Rendering ----------
function formatDate(iso) {
  if (!iso) return 'No due date';
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

function makeButton(className, label, text, onClick, disabled = false) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = className;
  b.setAttribute('aria-label', label);
  b.title = label;
  b.textContent = text;
  b.disabled = disabled;
  b.addEventListener('click', onClick);
  return b;
}

function createCard(task) {
  const li = document.createElement('li');
  li.className = 'card' + (task.column === 'done' ? ' is-done' : '');
  li.dataset.id = task.id;

  const tag = document.createElement('span');
  tag.className = 'tag ' + TAG_CLASS[task.tag];
  tag.textContent = task.tag;

  const title = document.createElement('h4');
  title.textContent = task.title;

  const foot = document.createElement('footer');
  foot.className = 'card-foot';

  const due = document.createElement('span');
  due.className = 'due';
  due.textContent = 'Due ' + formatDate(task.due);

  const actions = document.createElement('div');
  actions.className = 'card-actions';
  const pos = COLUMNS.indexOf(task.column);
  actions.append(
    makeButton('icon-btn', `Move to ${COLUMN_NAMES[COLUMNS[pos - 1]] || ''}`, '\u2039', () => moveTask(task.id, -1), pos === 0),
    makeButton('icon-btn', `Move to ${COLUMN_NAMES[COLUMNS[pos + 1]] || ''}`, '\u203A', () => moveTask(task.id, 1), pos === COLUMNS.length - 1),
    makeButton('icon-btn icon-btn-danger', 'Delete task', '\u00D7', () => deleteTask(task.id))
  );

  foot.append(due, actions);
  li.append(tag, title);
  if (task.desc) {
    const desc = document.createElement('p');
    desc.textContent = task.desc;
    li.append(desc);
  }
  li.append(foot);
  return li;
}

function render() {
  const query = searchText.toLowerCase();

  COLUMNS.forEach(col => {
    const section = document.querySelector(`[data-column="${col}"]`);
    const list = section.querySelector('.card-list');
    const empty = section.querySelector('.empty');
    list.replaceChildren();

    const visible = tasks.filter(t =>
      t.column === col &&
      (t.title + ' ' + t.desc + ' ' + t.tag).toLowerCase().includes(query)
    );
    visible.forEach(t => list.append(createCard(t)));

    section.querySelector('.count').textContent = tasks.filter(t => t.column === col).length;
    empty.hidden = visible.length > 0;
    empty.textContent = query ? 'No matching tasks' : 'No tasks here yet';
  });

  const total = tasks.length;
  const done = tasks.filter(t => t.column === 'done').length;
  document.getElementById('total').textContent = total;
  document.getElementById('progress-text').textContent = `${done} of ${total} done`;
  document.getElementById('bar').style.width = (total ? Math.round(done / total * 100) : 0) + '%';
}

// ---------- Events ----------
document.querySelectorAll('.add-inline').forEach(btn => {
  btn.addEventListener('click', () => {
    columnSelect.value = btn.closest('.column').dataset.column;
    dialog.showModal();
  });
});

document.getElementById('open-add').addEventListener('click', () => {
  columnSelect.value = 'todo';
  dialog.showModal();
});

form.addEventListener('submit', e => {
  if (e.submitter && e.submitter.value === 'save') {
    const data = new FormData(form);
    addTask({
      title: data.get('title'),
      desc: data.get('desc') || '',
      column: data.get('column'),
      tag: data.get('tag'),
      due: data.get('due'),
    });
  }
  form.reset();
});

searchInput.addEventListener('input', () => {
  searchText = searchInput.value.trim();
  render();
});

document.getElementById('btn-starter').addEventListener('click', loadStarterData);
document.getElementById('btn-clear').addEventListener('click', clearAll);
document.getElementById('btn-export').addEventListener('click', exportTasks);
document.getElementById('btn-import').addEventListener('click', () => importFile.click());
importFile.addEventListener('change', () => {
  importTasks(importFile.files[0]);
  importFile.value = ''; // lets the same file be chosen again
});

// Keep several open tabs in sync
window.addEventListener('storage', e => {
  if (e.key === STORAGE_KEY) init();
});

init();
