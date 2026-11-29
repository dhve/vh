import { parseNotebook, mergeNotebookEdits, formatNotebook, notebookFields } from './studio-notebook.mjs';

const workbench = document.querySelector('.light-workbench');
const brightness = document.querySelector('#studio-brightness');
const scene = document.querySelector('#studio-scene');
const power = document.querySelector('.lamp-switch');
const toneButtons = [...document.querySelectorAll('[data-tone]')];
const finishButtons = [...document.querySelectorAll('button[data-finish]')];
const tones = { warm: '#ffd292', soft: '#ffe4b9', neutral: '#f4f0df' };
const defaults = { powered: true, brightness: 65, tone: 'warm', finish: 'ivory', scene: 'evening' };
let light = { ...defaults };
const capitalize = value => value.charAt(0).toUpperCase() + value.slice(1);

function renderLight() {
  workbench.dataset.scene = light.scene;
  workbench.dataset.finish = light.finish;
  workbench.dataset.powered = String(light.powered);
  workbench.style.setProperty('--light-level', String(light.brightness / 100));
  workbench.style.setProperty('--light-color', tones[light.tone]);
  brightness.value = String(light.brightness);
  scene.value = light.scene;
  document.querySelector('#brightness-value').textContent = `${light.brightness}%`;
  power.setAttribute('aria-pressed', String(light.powered));
  document.querySelector('[data-power-label]').textContent = light.powered ? 'On' : 'Off';
  toneButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.tone === light.tone)));
  finishButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.finish === light.finish)));
  const description = `${capitalize(light.finish)} finish. ${light.powered ? capitalize(light.tone) + ' light' : 'Light off'}. ${capitalize(light.scene)} scene.`;
  document.querySelector('#light-description').textContent = description;
  document.querySelector('#lamp-sketch-title').textContent = `Table lamp sketch. ${description}`;
}

document.querySelector('[data-workbench-controls]').disabled = false;
power.disabled = false;
document.querySelector('[data-reset-light]').disabled = false;
power.addEventListener('click', () => { light.powered = !light.powered; renderLight(); });
brightness.addEventListener('input', () => { light.brightness = Number(brightness.value); renderLight(); });
scene.addEventListener('change', () => {
  light.scene = scene.value;
  const settings = { evening: { brightness: 65, tone: 'warm' }, reading: { brightness: 90, tone: 'soft' }, daylight: { brightness: 35, tone: 'neutral' } };
  Object.assign(light, settings[light.scene]);
  renderLight();
});
toneButtons.forEach(button => button.addEventListener('click', () => { light.tone = button.dataset.tone; renderLight(); }));
finishButtons.forEach(button => button.addEventListener('click', () => { light.finish = button.dataset.finish; renderLight(); }));
document.querySelector('[data-reset-light]').addEventListener('click', () => { light = { ...defaults }; renderLight(); });
renderLight();

const filters = [...document.querySelectorAll('[data-filter]')];
const studies = [...document.querySelectorAll('[data-category]')];
document.querySelector('.study-filters').hidden = false;
filters.forEach(button => button.addEventListener('click', () => {
  const category = button.dataset.filter;
  filters.forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
  studies.forEach(study => { study.hidden = category !== 'all' && study.dataset.category !== category; });
  const count = studies.filter(study => !study.hidden).length;
  document.querySelector('.study-count').textContent = `${count} ${count === 1 ? 'study' : 'studies'}`;
}));

const form = document.querySelector('.notebook-form');
const noteStatus = document.querySelector('.notebook-status');
const download = document.querySelector('.notebook-download');
const clear = document.querySelector('.notebook-clear');
const confirmation = document.querySelector('.notebook-confirm');
const storageKey = 'vh-studio-notebook-v1';
const inputs = Object.fromEntries(notebookFields.map(key => [key, form.elements.namedItem(key)]));
let pendingEdits = {};
let storageAvailable = true;
let saved;
try { saved = localStorage.getItem(storageKey); } catch { storageAvailable = false; }
const restored = parseNotebook(saved);
function applyNotebook(fields) {
  notebookFields.forEach(key => {
    if (inputs[key].value !== fields[key]) inputs[key].value = fields[key];
  });
}
applyNotebook(restored);
form.querySelector('fieldset').disabled = false;
form.addEventListener('submit', event => event.preventDefault());
const readFields = () => Object.fromEntries(notebookFields.map(key => [key, inputs[key].value]));
function updateNotebookActions() {
  const hasText = notebookFields.some(key => inputs[key].value.trim());
  download.disabled = !hasText;
  clear.disabled = !hasText;
  return hasText;
}
function updateSaveStatus(hasText) {
  noteStatus.textContent = Object.keys(pendingEdits).length ? 'Your latest edits are not saved. Download your idea before leaving.' : !storageAvailable ? 'Browser storage is unavailable. Download your idea before leaving.' : hasText ? 'Saved in this browser. Nothing is sent to v/h.' : 'Your notebook is empty.';
}
form.addEventListener('input', event => {
  if (!notebookFields.includes(event.target.name)) return;
  pendingEdits[event.target.name] = event.target.value;
  confirmation.hidden = true;
  try {
    const fields = mergeNotebookEdits(localStorage.getItem(storageKey), pendingEdits);
    localStorage.setItem(storageKey, JSON.stringify({ version: 1, fields }));
    pendingEdits = {};
    applyNotebook(fields);
    storageAvailable = true;
  } catch { storageAvailable = false; }
  updateSaveStatus(updateNotebookActions());
});
updateSaveStatus(updateNotebookActions());

window.addEventListener('storage', event => {
  if (event.key !== storageKey && event.key !== null) return;
  try {
    if (event.storageArea !== localStorage) return;
    // Read the latest draft rather than an event queued before a newer edit.
    applyNotebook(mergeNotebookEdits(localStorage.getItem(storageKey), pendingEdits));
    confirmation.hidden = true;
    storageAvailable = true;
  } catch { storageAvailable = false; }
  updateSaveStatus(updateNotebookActions());
});

download.addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([formatNotebook(readFields())], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'vh-studio-idea.txt';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
});
clear.addEventListener('click', () => {
  confirmation.hidden = false;
  document.querySelector('[data-cancel-clear]').focus();
});
document.querySelector('[data-cancel-clear]').addEventListener('click', () => { confirmation.hidden = true; clear.focus(); });
document.querySelector('[data-confirm-clear]').addEventListener('click', () => {
  let savedCopyCleared = true;
  try {
    localStorage.removeItem(storageKey);
  } catch {
    savedCopyCleared = false;
    storageAvailable = false;
  }
  pendingEdits = {};
  notebookFields.forEach(key => { inputs[key].value = ''; });
  confirmation.hidden = true;
  updateNotebookActions();
  noteStatus.textContent = savedCopyCleared ? 'Notebook cleared.' : 'Cleared here. Browser storage is unavailable, so a previously saved copy may remain.';
  inputs.need.focus();
});
