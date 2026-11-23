// Responsibility: show the signed-in account, its plan and machines, and release a machine.
import { call } from './api.js';
import { load, clear } from './session.js';
import { start, state, notice, noteFor } from './view.js';

start();
const token = load();
if (!token) location.replace('account/signin/');
const page = document.querySelector('[data-state=account]');
const rowTpl = document.getElementById('machine-row');
let me = null;
let machines = null;

function expired() {
  clear();
  location.replace('account/signin/?expired=1');
}

function fill(tpl, ...args) {
  return args.reduce((s, a, i) => s.replace(`{${i}}`, a), tpl);
}

function day(iso) {
  return new Intl.DateTimeFormat(document.documentElement.lang, { dateStyle: 'medium' }).format(new Date(iso));
}

const EDITIONS = { pro: 'PRO', standard: 'Standard', lite: 'Lite' };

function render() {
  if (!me || !machines) return;
  page.querySelector('[data-who]').textContent = me.email;
  page.querySelector('[data-edition]').textContent = EDITIONS[me.edition] || me.edition;
  const until = page.querySelector('[data-until]');
  const trial = !me.lifetime && me.edition === 'pro' && Date.parse(me.trialEndsAt) > Date.now();
  until.hidden = !trial;
  if (trial) until.textContent = fill(until.dataset.tpl, day(me.trialEndsAt));
  const cap = page.querySelector('[data-cap]');
  cap.textContent = fill(cap.dataset.tpl, machines.machines.length, machines.limit);
  const limit = page.querySelector('[data-limit]');
  limit.textContent = fill(limit.dataset.tpl, machines.limit);
  limit.hidden = machines.machines.length < machines.limit;
  const list = page.querySelector('[data-machines]');
  list.replaceChildren(...machines.machines.map(m => {
    const row = rowTpl.content.firstElementChild.cloneNode(true);
    row.querySelector('.n').textContent = m.name || m.fingerprint;
    row.querySelector('.d').textContent = day(m.activatedAt);
    const b = row.querySelector('button');
    b.dataset.tip = document.getElementById('tip-release').textContent;
    b.setAttribute('aria-label', b.dataset.tip);
    b.addEventListener('click', () => release(m.fingerprint));
    return row;
  }));
}

// The tooltips and the date templates come from the translated hidden texts.
function retitle() {
  document.querySelectorAll('[data-tip-from]').forEach(el => {
    const src = document.getElementById(el.dataset.tipFrom);
    el.dataset.tip = src.textContent;
    el.setAttribute('aria-label', src.textContent);
  });
  ['until', 'cap', 'limit'].forEach(k => {
    const el = page.querySelector(`[data-${k}]`);
    el.dataset.tpl = document.getElementById(`tpl-${k}`).textContent;
  });
  render();
}

async function loadMachines() {
  const r = await call('GET', '/machines', undefined, token);
  if (r.status === 401) return expired();
  if (r.status !== 200) { notice(page, noteFor(r.status)); return; }
  machines = r.data;
  render();
}

async function release(fingerprint) {
  const r = await call('DELETE', `/machines/${encodeURIComponent(fingerprint)}`, undefined, token);
  if (r.status === 401) return expired();
  if (r.status !== 204 && r.status !== 404) return notice(page, noteFor(r.status));
  notice(page, null);
  loadMachines();
}

async function boot() {
  const r = await call('GET', '/accounts/me', undefined, token);
  if (r.status === 401) return expired();
  if (r.status !== 200) { state('account'); notice(page, noteFor(r.status)); return; }
  me = r.data;
  state('account');
  await loadMachines();
}

document.querySelector('[data-sign-out]').addEventListener('click', () => {
  clear();
  location.assign('account/signin/');
});
document.addEventListener('jovee:lang', retitle);
retitle();
if (token) boot();
