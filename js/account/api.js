// Responsibility: call the JoVee API and say how each call ended.

// The local backend (go run ./cmd/api) answers on 8080; the site everywhere else.
const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
const BASE = LOCAL ? 'http://localhost:8080' : 'https://api.jovee.studio';

// call answers {status, data}; status 0 means no connection.
export async function call(method, path, body, token) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  let r;
  try {
    r = await fetch(BASE + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch (e) {
    return { status: 0, data: null };
  }
  let data = null;
  try { data = await r.json(); } catch (e) { /* 204 and errors without a body */ }
  return { status: r.status, data };
}
