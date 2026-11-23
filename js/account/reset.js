// Responsibility: set the new password of a reset link.
import { call } from './api.js';
import { start, state, notice, noteFor, busy, param } from './view.js';

start();
const token = param('token');
const form = document.querySelector('form');
const pass = form.elements.password;
const confirm = form.elements.confirm;
const hint = form.querySelector('.acct-hint');
if (!token) state('bad-link');

// short marks the password and its hint when the password is out of 8 to 72 bytes.
function short(on) {
  pass.classList.toggle('err', on);
  hint.classList.toggle('bad', on);
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  notice(form, null);
  const n = new TextEncoder().encode(pass.value).length;
  short(n < 8 || n > 72);
  if (n < 8 || n > 72) return;
  const differ = confirm.value !== pass.value;
  confirm.classList.toggle('err', differ);
  if (differ) return notice(form, 'mismatch');
  busy(form, true);
  const r = await call('POST', '/password-resets/confirmation', { token, password: pass.value });
  busy(form, false);
  if (r.status === 204) return state('done');
  if (r.status === 401) return state('bad-link');
  if (r.status === 400) return short(true);
  notice(form, noteFor(r.status));
});
