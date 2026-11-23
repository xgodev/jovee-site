// Responsibility: create an account from the site.
import { call } from './api.js';
import { start, state, notice, noteFor, busy } from './view.js';

start();
const form = document.querySelector('form');
const pass = form.elements.password;
const confirm = form.elements.confirm;

form.addEventListener('submit', async e => {
  e.preventDefault();
  const differ = confirm.value !== pass.value;
  confirm.classList.toggle('err', differ);
  if (differ) return notice(form, 'mismatch');
  busy(form, true);
  const email = form.elements.email.value;
  const r = await call('POST', '/accounts', { email, password: pass.value });
  busy(form, false);
  if (r.status === 201) {
    document.querySelector('[data-email]').textContent = email.trim().toLowerCase();
    return state('sent');
  }
  notice(form, r.status === 409 ? 'taken' : noteFor(r.status));
});
