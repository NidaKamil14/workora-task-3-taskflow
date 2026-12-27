// main.js: the page. It keeps the tasks in one variable, draws them, and turns clicks and key presses into
// the changes in tasks.js. TODOs 7 and 8 are here; everything else is written for you.
import {
  MAX_LENGTH, FILTERS, addTask, toggleTask, editTask, removeTask, clearDone, filterTasks, leftText,
} from './tasks.js';
import { loadTasks, saveTasks } from './storage.js';

const $ = (selector) => document.querySelector(selector);

// The browser can have storage turned off; then even reading localStorage throws. null: nowhere to save.
const storage = (() => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
})();

let tasks = [];
let filter = 'all';
let editingId = null;                 // the id of the task being edited, or null

const EMPTY = {
  all: 'Your journal is empty. Add your first task to begin.',
  active: 'No active tasks. Add a task or reopen one from Done.',
  done: 'No completed tasks yet.',
};

// ---------------------------------------------------------------- written for you

// Every change goes through here: keep the new array, save it, say what happened, draw the page again.
function update(next, message) {
  tasks = next;
  editingId = null;
  if (saveTasks(storage, tasks)) say(message);
  else say('This browser did not let the board save, so this change will be gone after a refresh.', 'error');
  render();
}

// A line in #status, which screen readers read out (role="status"). kind 'error' shows it in red.
function say(message, kind = 'info') {
  const status = $('#status');
  status.textContent = message;
  status.dataset.kind = kind;
}

// The filter lives in the address (#active), so a refresh, a bookmark and the Back button keep it.
function filterFromAddress() {
  const name = location.hash.slice(1);
  return FILTERS.includes(name) ? name : 'all';
}

// Drawing the list again replaces its elements, and the keyboard focus would be lost with them. render()
// notes which part of which task had the focus, draws, then gives the focus to that part of the new element.
function render() {
  const before = document.activeElement;
  const item = before && before.closest ? before.closest('.task') : null;
  const part = before && before.dataset ? before.dataset.part : null;
  drawList();
  for (const button of document.querySelectorAll('.filters button')) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
  }
  $('#clear-done').hidden = !tasks.some((task) => task.done);
  const editBox = $('#task-list .edit-box');
  if (editBox) {
    editBox.focus();
    editBox.select();
  } else if (item && part) {
    const wanted = ['edit-box', 'save', 'cancel'].includes(part) ? 'edit' : part;
    const again = $(`#task-list .task[data-id="${item.dataset.id}"] [data-part="${wanted}"]`);
    (again || $('#task-text')).focus();
  } else if (before === $('#clear-done') && before.hidden) {
    $('#task-text').focus();
  }
}

// The filter buttons only change the address; the hashchange event then redraws. Clear done is one update().
function setupFilters() {
  $('.filters').addEventListener('click', (event) => {
    const button = event.target.closest('button[data-filter]');
    if (button) location.hash = button.dataset.filter;
  });
  window.addEventListener('hashchange', () => {
    filter = filterFromAddress();
    editingId = null;
    render();
  });
  $('#clear-done').addEventListener('click', () => {
    const count = tasks.filter((task) => task.done).length;
    update(clearDone(tasks), `Cleared ${count} done ${count === 1 ? 'task' : 'tasks'}.`);
  });
}

// ---------------------------------------------------------------- TODO 7: drawing the list

// TODO 7: two functions. Build every element with document.createElement and put text in with textContent,
// never with innerHTML: a task called <img src=x onerror=alert(1)> must show those letters, not run them.
//   taskItem(task): one li for one task: class "task" (and "done" as well when task.done), data-id = task.id,
//     holding three things:
//       - an input with type "checkbox", id `task-${task.id}`, checked when done, and data-part "check";
//       - a label whose htmlFor is that id, with the task's text as its textContent;
//       - a span with class "task-actions" holding two buttons (type "button"): Edit (class and data-part
//         "edit") and Delete (class and data-part "delete"). Give each an aria-label that names the task,
//         such as `Edit: ${task.text}`, so a screen reader says which task the button is for.
//     When task.id === editingId, the li holds only an input instead: class "edit-box", type "text", value
//     task.text, maxLength MAX_LENGTH, data-part "edit-box" and aria-label "Edit task".
//   drawList(): empty the list, $('#task-list').replaceChildren(), then append taskItem(task) for each task in
//     filterTasks(tasks, filter). Set $('#count').textContent to leftText(tasks), and $('#empty').textContent
//     to EMPTY[filter] when no task is shown, or to '' when some are.
const rowIcons = {
  edit: 'M4 16l-1 5 5-1L19 9l-4-4L4 16Zm11-11 2-2a1.5 1.5 0 0 1 2.1 0L21 5a1.5 1.5 0 0 1 0 2.1L19 9',
  delete: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v6m4-6v6',
  save: 'm5 12 4 4L19 6',
  cancel: 'm6 6 12 12M18 6 6 18',
};

function rowButton(part, label) {
  const xmlns = 'http://www.w3.org/2000/svg';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = part;
  button.dataset.part = part;
  button.setAttribute('aria-label', label);
  button.title = label;

  const icon = document.createElementNS(xmlns, 'svg');
  icon.setAttribute('viewBox', '0 0 24 24');
  icon.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(xmlns, 'path');
  path.setAttribute('d', rowIcons[part]);
  icon.append(path);
  button.append(icon);
  return button;
}

function taskItem(task) {
  const row = document.createElement('li');
  row.className = task.done ? 'task done' : 'task';
  row.dataset.id = String(task.id);
  const actions = document.createElement('span');
  actions.className = 'task-actions';

  if (editingId === task.id) {
    const edit = document.createElement('input');
    edit.type = 'text';
    edit.className = 'edit-box';
    edit.value = task.text;
    edit.maxLength = MAX_LENGTH;
    edit.dataset.part = 'edit-box';
    edit.setAttribute('aria-label', 'Edit task');
    actions.append(rowButton('save', 'Save task edit'), rowButton('cancel', 'Cancel task edit'));
    row.append(edit, actions);
  } else {
    const check = document.createElement('input');
    check.type = 'checkbox';
    check.id = `task-${task.id}`;
    check.dataset.part = 'check';
    check.checked = task.done;

    const label = document.createElement('label');
    label.htmlFor = check.id;
    const flower = document.createElement('span');
    flower.className = 'task-flower';
    flower.setAttribute('aria-hidden', 'true');
    flower.textContent = '✿';
    const words = document.createElement('span');
    words.className = 'task-words';
    words.textContent = task.text;
    label.append(flower, words);
    actions.append(rowButton('edit', `Edit: ${task.text}`), rowButton('delete', `Delete: ${task.text}`));
    row.append(check, label, actions);
  }
  return row;
}

function drawList() {
  const visible = filterTasks(tasks, filter);
  $('#task-list').replaceChildren(...visible.map(taskItem));
  $('#empty').textContent = visible.length ? '' : EMPTY[filter];
  $('#count').textContent = leftText(tasks);
  const completed = tasks.filter((task) => task.done).length;
  $('#progress').textContent = `${completed} of ${tasks.length} tasks completed`;
}

function saveEdit(row, id) {
  const box = row.querySelector('.edit-box');
  try {
    const next = editTask(tasks, id, box.value);
    update(next, `Edited: ${next.find((task) => task.id === id).text}`);
  } catch (error) {
    say(error.message, 'error');
    box.focus();
  }
}

function cancelEdit() {
  editingId = null;
  render();
}

function setupEvents() {
  const box = $('#task-text');
  const form = $('#new-task');
  form.addEventListener('invalid', () => say('Write a few words first.', 'error'), true);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    try {
      const next = addTask(tasks, box.value);
      const added = next.at(-1);
      update(next, `Added: ${added.text}`);
      box.value = '';
      $(`.task[data-id="${added.id}"]`)?.classList.add('just-added');
    } catch (error) {
      say(error.message, 'error');
    }
    box.focus();
  });

  const list = $('#task-list');
  list.addEventListener('click', (event) => {
    const control = event.target.closest('[data-part]');
    const row = control?.closest('.task');
    if (!row) return;

    const id = Number(row.dataset.id);
    const task = tasks.find((item) => item.id === id);
    if (!task) return;
    switch (control.dataset.part) {
      case 'check':
        update(toggleTask(tasks, id), `${task.done ? 'Reopened' : 'Completed'}: ${task.text}`);
        break;
      case 'delete':
        update(removeTask(tasks, id), `Deleted: ${task.text}`);
        break;
      case 'edit':
        editingId = id;
        render();
        break;
      case 'save':
        saveEdit(row, id);
        break;
      case 'cancel':
        cancelEdit();
        break;
    }
  });

  list.addEventListener('keydown', (event) => {
    if (event.target.dataset.part !== 'edit-box' || event.isComposing) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      const row = event.target.closest('.task');
      saveEdit(row, Number(row.dataset.id));
    } else if (event.key === 'Escape') {
      event.preventDefault();
      cancelEdit();
    }
  });
}

const appearanceKey = 'taskflow.appearance';
const appearanceDefaults = { color: '#f3e9d7', wallpaper: '', opacity: 0.35, blur: 0 };
const presets = [
  ['Sand', '#f3e9d7'], ['Rose', '#f6e1e7'], ['Sky', '#ddebf0'], ['Sage', '#dde8dc'],
  ['Lavender', '#e7ddf0'], ['Peach', '#f3ddc9'], ['Stone', '#e5e1dc'], ['Taupe', '#d8d0c4'],
];
const wallpaperType = /^image\/(png|jpeg|webp|gif|avif)$/;
const wallpaperData = /^data:image\/(png|jpeg|webp|gif|avif);base64,/;
const wallpaperLimit = 2 * 1024 * 1024;

function loadAppearance() {
  try {
    const saved = JSON.parse(storage.getItem(appearanceKey));
    return {
      color: /^#[a-f0-9]{6}$/i.test(saved?.color) ? saved.color.toLowerCase() : appearanceDefaults.color,
      wallpaper: wallpaperData.test(saved?.wallpaper) ? saved.wallpaper : '',
      opacity: Number.isFinite(saved?.opacity) && saved.opacity >= 0.1 && saved.opacity <= 1
        ? saved.opacity : appearanceDefaults.opacity,
      blur: Number.isInteger(saved?.blur) && saved.blur >= 0 && saved.blur <= 12
        ? saved.blur : appearanceDefaults.blur,
    };
  } catch {
    return { ...appearanceDefaults };
  }
}

function setupAppearance() {
  const panel = $('#appearance-panel');
  const toggle = $('#appearance-toggle');
  const swatches = $('#background-presets');
  const color = $('#custom-background');
  const file = $('#wallpaper-file');
  const opacity = $('#wallpaper-opacity');
  const blur = $('#wallpaper-blur');
  const status = $('#appearance-status');
  const wallpaper = $('.wallpaper');
  let appearance = loadAppearance();
  let upload = 0;

  function drawAppearance() {
    document.documentElement.style.setProperty('--page-background', appearance.color);
    wallpaper.style.backgroundImage = appearance.wallpaper ? `url("${appearance.wallpaper}")` : '';
    wallpaper.style.opacity = appearance.opacity;
    wallpaper.style.filter = `blur(${appearance.blur}px)`;
    $('#wallpaper-settings').hidden = !appearance.wallpaper;
    color.value = appearance.color;
    opacity.value = appearance.opacity;
    blur.value = appearance.blur;
    for (const swatch of swatches.children) {
      swatch.setAttribute('aria-pressed', String(swatch.dataset.color === appearance.color));
    }
  }

  function applyAppearance(changes) {
    appearance = { ...appearance, ...changes };
    drawAppearance();
    try {
      storage.setItem(appearanceKey, JSON.stringify(appearance));
      status.textContent = '';
    } catch {
      status.textContent = 'Your appearance changes could not be saved in this browser.';
    }
  }

  for (const [name, value] of presets) {
    const swatch = document.createElement('button');
    swatch.type = 'button';
    swatch.dataset.color = value;
    swatch.style.backgroundColor = value;
    swatch.setAttribute('aria-label', name);
    swatch.title = name;
    swatches.append(swatch);
  }

  function setPanel(open, restoreFocus = false) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (restoreFocus) toggle.focus();
  }

  toggle.addEventListener('click', () => setPanel(panel.hidden));
  document.addEventListener('pointerdown', (event) => {
    if (!panel.hidden && !event.target.closest('.appearance')) setPanel(false);
  });
  $('.appearance').addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || panel.hidden) return;
    event.preventDefault();
    setPanel(false, true);
  });
  swatches.addEventListener('click', (event) => {
    const swatch = event.target.closest('[data-color]');
    if (swatch) applyAppearance({ color: swatch.dataset.color });
  });
  color.addEventListener('change', () => applyAppearance({ color: color.value }));
  opacity.addEventListener('input', () => {
    appearance.opacity = Number(opacity.value);
    wallpaper.style.opacity = appearance.opacity;
  });
  opacity.addEventListener('change', () => applyAppearance({ opacity: Number(opacity.value) }));
  blur.addEventListener('input', () => {
    appearance.blur = Number(blur.value);
    wallpaper.style.filter = `blur(${appearance.blur}px)`;
  });
  blur.addEventListener('change', () => applyAppearance({ blur: Number(blur.value) }));
  file.addEventListener('change', () => {
    const image = file.files[0];
    if (!image) return;
    const attempt = ++upload;
    file.value = '';
    if (!wallpaperType.test(image.type) || image.size > wallpaperLimit) {
      status.textContent = 'Choose a PNG, JPEG, WebP, GIF, or AVIF image up to 2 MB.';
      return;
    }
    const reader = new FileReader();
    reader.addEventListener('load', () => {
      if (attempt === upload) applyAppearance({ wallpaper: reader.result });
    });
    reader.addEventListener('error', () => {
      if (attempt === upload) status.textContent = 'That image could not be opened.';
    });
    reader.readAsDataURL(image);
  });
  $('#reset-appearance').addEventListener('click', () => {
    upload++;
    file.value = '';
    applyAppearance(appearanceDefaults);
  });
  drawAppearance();
}

// ---------------------------------------------------------------- starting up (written for you)

// A TODO that is not written yet: say so at the bottom of the page. The note keeps the earliest TODO.
let shownTodo = Infinity;
function showProblem(err) {
  const box = $('#todo-note');
  const todo = /^TODO (\d+)/.exec(err.message);
  if (todo && Number(todo[1]) > shownTodo) return;
  if (todo) shownTodo = Number(todo[1]);
  box.textContent = todo
    ? `${err.message}. Write it, save, and reload the page. node check.mjs shows what it must do.`
    : `Something went wrong: ${err.message}. Press F12 and open the Console to see where.`;
  box.hidden = false;
}

function start() {
  $('#today').textContent = new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  if (!$('#new-task') || !$('#task-text') || !$('#status')) {
    throw new Error('TODO 1: the form and #status are not in index.html yet');
  }
  for (const selector of ['.filters', '#task-list', '#empty', '#count', '#clear-done']) {
    if (!$(selector)) throw new Error(`TODO 2: ${selector} is not in index.html yet`);
  }
  try {
    tasks = loadTasks(storage);
  } catch (err) {
    showProblem(err);
  }
  filter = filterFromAddress();
  setupFilters();
  setupEvents();
  setupAppearance();
  render();
}

try {
  start();
} catch (err) {
  showProblem(err);
}
