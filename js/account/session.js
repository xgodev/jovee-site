// Responsibility: keep the login token of this browser.

const KEY = 'jovee-session';

export function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && s.token && Date.parse(s.expiresAt) > Date.now()) return s.token;
  } catch (e) { /* storage blocked or bad value: signed out */ }
  return null;
}

export function save(session) {
  try { localStorage.setItem(KEY, JSON.stringify(session)); } catch (e) { /* storage blocked: signed in for this page only */ }
}

export function clear() {
  try { localStorage.removeItem(KEY); } catch (e) { /* nothing kept */ }
}
