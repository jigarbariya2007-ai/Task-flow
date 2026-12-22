/* TaskFlow - Week 2: Add, Move and Delete tasks */

// ---------- State ----------
const COLUMNS = ['todo', 'doing', 'done'];
const COLUMN_NAMES = { todo: 'To Do', doing: 'In Progress', done: 'Done' };
const TAG_CLASS = { Design: 'tag-design', Development: 'tag-dev', Content: 'tag-content' };

let tasks = [
  { id: 1, title: 'Sketch the homepage wireframe', desc: 'Header, hero and three feature blocks on paper first.', column: 'todo',  tag: 'Design',      due: '2026-12-19' },
  { id: 2, title: 'Write the product description',  desc: 'Keep it under 80 words and use plain language.',     column: 'todo',  tag: 'Content',     due: '2026-12-21' },
  { id: 3, title: 'Build the navigation bar',       desc: 'Flexbox layout with a menu that collapses on mobile.', column: 'doing', tag: 'Development', due: '2026-12-20' },
  { id: 4, title: 'Pick a colour palette',          desc: 'Four colours with enough contrast for text.',        column: 'doing', tag: 'Design',      due: '2026-12-20' },
  { id: 5, title: 'Set up the project folder',      desc: 'index.html, style.css and a Git repository.',        column: 'done',  tag: 'Development', due: '2026-12-15' },
  { id: 6, title: 'Collect reference websites',     desc: 'Five Kanban boards saved for inspiration.',          column: 'done',  tag: 'Content',     due: '2026-12-16' },
];
let nextId = 7;
let searchText = '';

// ---------- Element references ----------
const dialog = document.getElementById('add-dialog');
const form = document.getElementById('task-form');
const columnSelect = document.getElementById('column-select');
const searchInput = document.getElementById('search');

// ---------- Core actions ----------
function addTask({ title, desc, column, tag, due }) {
  tasks.push({ id: nextId++, title: title.trim(), desc: desc.trim(), column, tag, due });
  render();
}

function moveTask(id, direction) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  const index = COLUMNS.indexOf(task.column) + direction;
  if (index < 0 || index >= COLUMNS.length) return;
  task.column = COLUMNS[index];
  render();
}

function deleteTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  if (!confirm(`Delete "${task.title}"?`)) return;
  tasks = tasks.filter(t => t.id !== id);
  render();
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
  tag.className = 'tag ' + (TAG_CLASS[task.tag] || 'tag-dev');
  tag.textContent = task.tag;

  const title = document.createElement('h4');
  title.textContent = task.title;

  const desc = document.createElement('p');
  desc.textContent = task.desc;

  const foot = document.createElement('footer');
  foot.className = 'card-foot';

  const due = document.createElement('span');
  due.className = 'due';
  due.textContent = (task.column === 'done' ? 'Due ' : 'Due ') + formatDate(task.due);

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
  if (task.desc) li.append(desc);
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

  // Sprint summary
  const total = tasks.length;
  const done = tasks.filter(t => t.column === 'done').length;
  document.getElementById('total').textContent = total;
  document.getElementById('progress-text').textContent = `${done} of ${total} done`;
  document.getElementById('bar').style.width = (total ? Math.round(done / total * 100) : 0) + '%';
}

// ---------- Events ----------
// "+ Add a task" buttons preselect their own column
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

render();
