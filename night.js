'use strict';

const $ = id => document.getElementById(id);
const icons = {
  search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  week: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-14 5h1m3 0h1m3 0h1"/>',
  layers: '<path d="m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  check: '<circle cx="12" cy="12" r="9.5"/><path d="m8 12 3 3 5-6"/>',
  clock: '<circle cx="12" cy="12" r="9.5"/><path d="M12 7v6l3 1"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15"/>',
  flag: '<path d="M5 22V4c5-4 9 4 15 0v10c-6 4-10-4-15 0"/>',
  dots: '<path stroke-width="3.5" d="M5 12h.1m6.9 0h.1m6.9 0h.1"/>',
  plus: '<path d="M4 12h16M12 4v16"/>',
  down: '<path d="m5 9 7 7 7-7"/>',
  sort: '<path d="M8 4v16M4 8l4-4 4 4m4-4v16m-4-4 4 4 4-4"/>',
  filter: '<path d="M3 4h18v2l-7 8v7l-4-2v-5L3 6z"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  note: '<path d="M4 5h16M4 11h16M4 17h8"/>',
};

function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = icons[name]; // Only fixed artwork from this file
  return svg;
}

document.querySelectorAll('[data-icon]').forEach(node => node.append(icon(node.dataset.icon)));
document.querySelectorAll('[data-close]').forEach(btn => btn.onclick = () => btn.closest('dialog').close());

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function iconButton(name, label, action) {
  const btn = node('button', 'icon');
  btn.append(icon(name));
  btn.title = label;
  btn.setAttribute('aria-label', label);
  btn.onclick = action;
  return btn;
}

// Dates are local calendar days. Never convert a date-only field to UTC.
function day(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(part => String(part).padStart(2, '0')).join('-');
}

function formatDate(iso) {
  if (!iso) return 'Sem prazo';
  if (iso === day()) return 'Hoje';
  if (iso === day(1)) return 'Amanhã';
  if (iso === day(-1)) return 'Ontem';
  return new Date(iso + 'T12:00').toLocaleDateString('pt-BR', {
    day: 'numeric', month: 'short', year: iso.slice(0, 4) === day().slice(0, 4) ? undefined : 'numeric'
  });
}

const colors = {
  Lilás: '#c3a5ff', Verde: '#75d5a2', Azul: '#77ccff', Rosa: '#fa96be',
  Amarelo: '#f9d16d', Laranja: '#ff9e69', Turquesa: '#65dcd4'
};

function samples() {
  const projects = ['Trabalho', 'Pessoal', 'Estudos'].map((name, index) => ({
    name, id: 'p' + index, color: Object.keys(colors)[index], sample: true
  }));
  const tasks = [
    ['Revisar o protótipo do app', 0, 1, 0],
    ['Agendar consulta', 1, 2, 0],
    ['Estudar CSS Grid', 2, 2, 0],
    ['Comprar café', 1, 3, 0],
    ['Responder e-mails', 0, 1, 0, true],
    ['Ler o capítulo sobre acessibilidade', 2, 2, 0, true],
    ['Revisar o orçamento do site', 0, 1, 1],
    ['Separar livros para doação', 1, 3, 1],
    ['Praticar inglês', 2, 2, 2],
    ['Planejar a próxima entrega', 0, 1, 3],
    ['Atualizar o portfólio', 0, 2, 4],
    ['Fazer os exercícios de JavaScript', 2, 1, 5],
    ['Organizar as fotos da viagem', 1, 3, 6],
    ['Documentar os componentes', 0, 2, 7]
  ].map(([title, index, priority, offset, done = false], n) => ({
    id: 't' + n, title, note: '', project: projects[index].id, priority,
    due: day(offset), done, sample: true
  }));
  return { projects, tasks };
}

const key = 'nighttask:v1';
let readOnly = false;
function warn(text) {
  $('warning').textContent = text;
  $('warning').hidden = false;
}

function load() {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return samples();
    const result = JSON.parse(raw);
    if (Array.isArray(result.projects) && Array.isArray(result.tasks)) return result;
  } catch { /* Continue without overwriting existing data */ }
  readOnly = true;
  warn('Os dados locais não estão disponíveis. As alterações só valerão nesta aba.');
  return { projects: [], tasks: [] };
}

function newId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

function persist() {
  if (readOnly) return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
    $('warning').hidden = true;
  } catch {
    warn('Não foi possível salvar. Mantenha a aba aberta e verifique o espaço e as permissões do navegador.');
  }
}

let data = load();
let view = 'today';
let completed = false;
let today = day();
const views = {
  today: ['Hoje', 'calendar'],
  overdue: ['Atrasadas', 'clock'],
  week: ['Próximos 7 dias', 'week'],
  all: ['Todas as tarefas', 'layers'],
  done: ['Concluídas', 'check']
};

function projectFor(id) {
  return data.projects.find(p => p.id === id);
}

function normalize(text) {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function scope(id) {
  const end = day(7);
  switch (id) {
    case 'today': return data.tasks.filter(t => t.due === today);
    case 'overdue': return data.tasks.filter(t => t.due && t.due < today && !t.done);
    case 'week': return data.tasks.filter(t => t.due > today && t.due <= end);
    case 'all': return data.tasks;
    case 'done': return data.tasks.filter(t => t.done);
    default: return data.tasks.filter(t => t.project === id);
  }
}

function dot(project) {
  const mark = node('span', 'dot');
  mark.style.background = colors[project.color];
  return mark;
}

function navRow(id, label, image, count) {
  const button = node('button', 'nav-item');
  button.append(image, node('span', 'name', label), node('span', 'count', count));
  if (view === id && !query()) button.setAttribute('aria-current', 'page');
  button.onclick = () => navigate(id);
  return button;
}

function renderSidebar() {
  $('views').replaceChildren();
  for (const [id, [label, image]] of Object.entries(views)) {
    const tasks = scope(id);
    if (id === 'overdue' && !tasks.length && view !== id) continue;
    const count = id === 'today' ? tasks.filter(task => !task.done).length : tasks.length;
    $('views').append(navRow(id, label, icon(image), count));
  }

  $('projects').replaceChildren();
  for (const project of data.projects) {
    const line = node('div', 'project-line');
    line.append(navRow(project.id, project.name, dot(project), scope(project.id).length));
    line.append(iconButton('dots', 'Editar projeto ' + project.name, () => openProject(project)));
    $('projects').append(line);
  }
  $('clear-sample').hidden = ![...data.tasks, ...data.projects].some(item => item.sample);
}

function renderTask(task) {
  const row = node('li', task.done ? 'finished' : '');
  row.dataset.task = task.id;
  const box = node('input', 'box');
  box.type = 'checkbox';
  box.checked = task.done;
  box.setAttribute('aria-label', (task.done ? 'Reabrir ' : 'Concluir ') + task.title);
  box.onchange = () => {
    const adjacent = row.nextElementSibling || row.previousElementSibling;
    task.done = box.checked;
    commit();
    if (adjacent) document.querySelector('[data-task="' + adjacent.dataset.task + '"] .box')?.focus();
    notice(task.done ? 'Tarefa concluída' : 'Tarefa reaberta', 'Desfazer', () => {
      task.done = !task.done;
      commit();
    });
  };

  const body = node('button', 'task-body');
  const meta = node('span', 'meta');
  const due = node('span', task.due && task.due < today && !task.done ? 'late' : '');
  due.append(icon('calendar'), formatDate(task.due));
  meta.append(due);
  if (task.note) meta.append(icon('note'));
  const project = projectFor(task.project);
  const tag = node('span', 'tag');
  if (project) tag.append(dot(project), node('span', 'name', project.name));
  body.append(node('span', 'task-title', task.title), meta, tag);
  body.onclick = () => openTask(task);

  const priority = ['','Alta','Média','Baixa'][task.priority];
  const flag = iconButton('flag', 'Prioridade ' + priority + ' · Editar ' + task.title, () => {
    openTask(task);
    taskFields.priority.focus();
  });
  flag.classList.add('level-' + task.priority);
  row.append(box, body, flag, iconButton('dots', 'Editar tarefa ' + task.title, () => openTask(task)));
  return row;
}

const query = () => normalize($('search').value.trim());
function visibleTasks() {
  const keyword = query();
  const tasks = keyword ? data.tasks.filter(t => normalize([t.title, t.note, projectFor(t.project)?.name].join(' ')).includes(keyword)) : scope(view);
  const priority = Number($('filter').value);
  return priority ? tasks.filter(task => task.priority === priority) : tasks;
}

function render() {
  today = day();
  const results = visibleTasks();
  const done = results.filter(t => t.done).length;
  const filtered = !!$('filter').value;
  const heading = query() ? 'Busca' : views[view]?.[0] || projectFor(view)?.name || 'Hoje';
  const date = new Date().toLocaleDateString('pt-BR', {weekday:'long', month:'long', day:'numeric'});
  $('view-title').textContent = heading;
  $('view-title').classList.toggle('compact', heading.length > 13);
  $('today').dateTime = today;
  $('today').textContent = date[0].toUpperCase() + date.slice(1);
  $('progress-label').textContent = done + ' de ' + results.length + ' concluídas';
  $('progress').max = results.length || 1;
  $('progress').value = done;
  $('heading').textContent = query() ? 'Resultados' : 'Minhas tarefas';
  $('pending').querySelector('span').textContent = results.length - done;
  $('done').querySelector('span').textContent = done;
  $('pending').setAttribute('aria-pressed', !completed);
  $('done').setAttribute('aria-pressed', completed);
  $('pending').hidden = view === 'done' && !query();
  $('done').hidden = view === 'overdue' && !query();
  $('sort-label').textContent = { default:'Ordenar', due:'Prazo', priority:'Prioridade', name:'A a Z' }[$('sort').value];
  $('filter-label').textContent = filtered ? $('filter').selectedOptions[0].text : 'Filtros';
  $('filter-label').parentElement.classList.toggle('active', filtered);
  const list = results.filter(task => task.done === completed);
  const sort = $('sort').value;
  if (sort === 'name') list.sort((a,b) => a.title.localeCompare(b.title, 'pt-BR'));
  if (sort === 'priority') list.sort((a,b) => a.priority - b.priority);
  if (sort === 'due' || (sort === 'default' && ['week','overdue'].includes(view))) {
    list.sort((a,b) => (a.due || 'z').localeCompare(b.due || 'z'));
  }
  $('tasks').replaceChildren(...list.map(renderTask));
  $('empty').hidden = list.length > 0;
  $('empty').textContent = !results.length && (filtered || query()) ? 'Nenhuma tarefa encontrada.' :
    completed ? 'Nenhuma tarefa concluída nesta lista.' : 'Nenhuma tarefa pendente nesta lista.';
  $('add-task').hidden = !!query() || view === 'done';
  renderSidebar();
}

function commit() {
  persist();
  render();
}

function navigate(id, showDone = id === 'done') {
  view = id;
  completed = showDone;
  $('search').value = '';
  $('filter').value = '';
  $('sort').value = 'default';
  menu(false);
  render();
  window.scrollTo(0, 0);
}

let toastTimer;
function notice(message, label, action) {
  clearTimeout(toastTimer);
  const toast = $('toast');
  toast.hidden = false;
  toast.replaceChildren(node('span', '', message));
  if (action) {
    const btn = node('button', '', label);
    btn.onclick = () => { toast.hidden = true; action(); };
    toast.append(btn);
  }
  toastTimer = setTimeout(() => toast.hidden = true, action ? 6500 : 2500);
}

function confirmAction(title, detail, action) {
  const dialog = $('confirm');
  $('confirm-title').textContent = title;
  $('confirm-detail').textContent = detail;
  dialog.returnValue = '';
  dialog.onclose = () => { if (dialog.returnValue === 'yes') action(); };
  dialog.showModal();
}

function validate(input, error = '') {
  input.setCustomValidity(input.value.trim() ? error : 'Preencha este campo.');
  input.oninput = () => input.setCustomValidity('');
  return input.reportValidity();
}

const taskFields = $('task-form').elements;
let currentTask;
function openTask(task) {
  currentTask = task;
  $('editor-title').textContent = task ? 'Editar tarefa' : 'Nova tarefa';
  $('delete-task').hidden = !task;
  taskFields.title.setCustomValidity('');
  taskFields.title.value = task?.title ?? '';
  taskFields.note.value = task?.note ?? '';
  taskFields.due.value = task?.due ?? day(view === 'week' ? 1 : 0);
  taskFields.priority.value = task?.priority ?? ($('filter').value || 2);
  taskFields.project.replaceChildren(new Option('Sem projeto', ''));
  data.projects.forEach(p => taskFields.project.add(new Option(p.name, p.id)));
  taskFields.project.value = task?.project ?? projectFor(view)?.id ?? '';
  $('editor').showModal();
}

$('task-form').onsubmit = event => {
  event.preventDefault();
  if (!validate(taskFields.title)) return;
  const task = currentTask || { id: newId(), done: false };
  Object.assign(task, {
    title: taskFields.title.value.trim(), note: taskFields.note.value.trim(),
    due: taskFields.due.value, priority: Number(taskFields.priority.value),
    project: taskFields.project.value, sample: false
  });
  if (!currentTask) data.tasks.unshift(task);
  $('editor').close();
  if (visibleTasks().includes(task)) completed = task.done;
  else navigate(task.due === today ? 'today' : 'all', task.done);
  commit();
  notice(currentTask ? 'Alterações salvas' : 'Tarefa criada');
};

$('delete-task').onclick = () => {
  confirmAction('Excluir tarefa?', currentTask.title, () => {
    data.tasks = data.tasks.filter(t => t !== currentTask);
    $('editor').close();
    commit();
    notice('Tarefa excluída');
  });
};

const projectFields = $('project-form').elements;
for (const [color, hex] of Object.entries(colors)) {
  const radio = node('input');
  radio.type = 'radio';
  radio.name = 'color';
  radio.value = color;
  radio.title = color;
  radio.style.backgroundColor = hex;
  radio.setAttribute('aria-label', color);
  $('colors').append(radio);
}

let currentProject;
function openProject(project) {
  currentProject = project;
  $('project-title').textContent = project ? 'Editar projeto' : 'Novo projeto';
  $('delete-project').hidden = !project;
  projectFields.projectName.setCustomValidity('');
  projectFields.projectName.value = project?.name ?? '';
  projectFields.color.value = project?.color || Object.keys(colors)[data.projects.length % Object.keys(colors).length];
  $('project-editor').showModal();
}

$('project-form').onsubmit = event => {
  event.preventDefault();
  const field = projectFields.projectName;
  const name = field.value.trim();
  const duplicate = data.projects.some(p => p !== currentProject && normalize(name) === normalize(p.name));
  if (!validate(field, duplicate ? 'Já existe um projeto com esse nome.' : '')) return;
  const project = currentProject || { id: newId() };
  Object.assign(project, { name, color: projectFields.color.value, sample: false });
  if (!currentProject) data.projects.push(project);
  $('project-editor').close();
  navigate(project.id);
  commit();
};

$('delete-project').onclick = () => {
  confirmAction('Excluir projeto?', 'As tarefas serão mantidas e ficarão sem projeto.', () => {
    for (const task of data.tasks) if (task.project === currentProject.id) task.project = '';
    data.projects = data.projects.filter(p => p !== currentProject);
    $('project-editor').close();
    navigate('all');
    commit();
  });
};

$('clear-sample').onclick = () => {
  confirmAction('Remover exemplos?', 'As tarefas criadas ou editadas por você e os projetos em uso serão mantidos.', () => {
    data.tasks = data.tasks.filter(t => !t.sample);
    data.projects = data.projects.filter(p => !p.sample || data.tasks.some(t => t.project === p.id));
    data.projects.forEach(p => p.sample = false);
    navigate('today');
    commit();
  });
};

const mobile = matchMedia('(max-width: 820px)');
function menu(open) {
  const shown = mobile.matches && open;
  $('sidebar').classList.toggle('shown', shown);
  $('sidebar').inert = mobile.matches && !shown;
  document.querySelector('main').inert = shown;
  $('scrim').hidden = !shown;
  $('open-menu').setAttribute('aria-expanded', shown);
  if (shown) $('close-menu').focus();
}
mobile.addEventListener('change', () => menu(false));
$('open-menu').onclick = () => menu(true);
$('open-search').onclick = () => { menu(true); $('search').focus(); };
$('close-menu').onclick = $('scrim').onclick = () => menu(false);

$('search').oninput = () => {
  const found = visibleTasks();
  completed = query() ? found.length > 0 && found.every(t => t.done) : view === 'done';
  render();
};
$('search').onkeydown = event => {
  if (event.key === 'Enter') { menu(false); $('search').blur(); }
};
$('sort').onchange = $('filter').onchange = render;
$('pending').onclick = () => { completed = false; render(); };
$('done').onclick = () => { completed = true; render(); };
$('new-task').onclick = $('add-task').onclick = () => openTask();
$('new-project').onclick = () => openProject();

document.addEventListener('keydown', event => {
  if (event.metaKey || event.ctrlKey || event.altKey || document.querySelector('dialog[open]')) return;
  if (event.key === 'Escape') {
    if ($('search').value) {
      $('search').value = '';
      $('search').oninput();
    }
    menu(false);
    return;
  }
  if (event.target.matches('input:not([type=checkbox]), select, textarea')) return;
  if (event.key === '/') {
    event.preventDefault();
    $('open-search').click();
  } else if (event.key.toLowerCase() === 'n') {
    event.preventDefault();
    openTask();
  }
});

window.addEventListener('focus', () => { if (today !== day()) render(); });
setInterval(() => { if (today !== day()) render(); }, 60000);
window.addEventListener('storage', event => {
  if (event.key !== key) return;
  if (document.querySelector('dialog[open]')) {
    warn('Há alterações em outra aba. Recarregue a página antes de editar para não substituir os dados.');
    readOnly = true;
    return;
  }
  data = load();
  if (!views[view] && !projectFor(view)) navigate('today');
  else render();
});
menu(false);
render();
persist();
