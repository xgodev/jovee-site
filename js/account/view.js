// Responsibility: show one state and one notice of an account page.
import { detectLang, applyLang, wireLangSwitch } from '../i18n.js';

export function start() {
  wireLangSwitch();
  applyLang(detectLang());
}

// state shows the [data-state] block named name and hides the others.
export function state(name) {
  document.querySelectorAll('[data-state]').forEach(el => { el.hidden = el.dataset.state !== name; });
}

// notice shows the [data-note] named name inside scope (none when name is null).
export function notice(scope, name) {
  scope.querySelectorAll('[data-note]').forEach(el => { el.hidden = el.dataset.note !== name; });
}

// noteFor is the notice of a failed call that every form shares.
export function noteFor(status) {
  if (status === 0) return 'offline';
  if (status === 400) return 'bad';
  return 'down';
}

// busy blocks a form's button while its call runs.
export function busy(form, on) {
  form.querySelector('button[type=submit]').disabled = on;
}

export function param(name) {
  return new URLSearchParams(location.search).get(name);
}
