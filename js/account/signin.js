// Responsibility: sign in from the site and open the account page.
import { call } from './api.js';
import { load, save } from './session.js';
import { start, notice, noteFor, busy, param } from './view.js';

start();
if (load()) location.replace('account/');
const form = document.querySelector('form');
const pass = form.elements.password;
if (param('expired')) notice(form, 'expired');

form.addEventListener('submit', async e => {
  e.preventDefault();
  busy(form, true);
  const r = await call('POST', '/sessions', { email: form.elements.email.value, password: pass.value });
  busy(form, false);
  pass.classList.toggle('err', r.status === 401);
  if (r.status === 201) { save(r.data); location.assign('account/'); return; }
  if (r.status === 401) return notice(form, 'wrong');
  if (r.status === 403) return notice(form, 'unconfirmed');
  notice(form, noteFor(r.status));
});
