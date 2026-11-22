// Responsibility: create an account from the site.
import { call } from './api.js';
import { start, state, notice, noteFor, busy } from './view.js';

start();
const form = document.querySelector('form');

form.addEventListener('submit', async e => {
  e.preventDefault();
  busy(form, true);
  const email = form.elements.email.value;
  const r = await call('POST', '/accounts', { email, password: form.elements.password.value });
  busy(form, false);
  if (r.status === 201) {
    document.querySelector('[data-email]').textContent = email.trim().toLowerCase();
    return state('sent');
  }
  notice(form, r.status === 409 ? 'taken' : noteFor(r.status));
});
