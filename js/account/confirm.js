// Responsibility: confirm the e-mail of a confirmation link.
import { call } from './api.js';
import { start, state, notice, noteFor } from './view.js';

start();
const token = new URLSearchParams(location.search).get('token');

async function confirm() {
  if (!token) return state('bad-link');
  const r = await call('POST', '/accounts/confirmation', { token });
  if (r.status === 204) return state('done');
  if (r.status === 400 || r.status === 401) return state('bad-link');
  state('failed');
  notice(document.querySelector('[data-state=failed]'), noteFor(r.status));
}

confirm();
