// Ordering on the website (25 Dec 2026): the same server and the same login (phone + OTP) as the buyer app.
// The login lives in this browser only. Menus and shops need no login.
const BASE = process.env.REACT_APP_API_URL || 'https://api.univerin.in/api';
const KEY = 'univerin_buyer';

export function session() {
  try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; }
}
export function saveSession(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode */ }
  window.dispatchEvent(new Event('buyer-session'));
}
export function logout() {
  try { localStorage.removeItem(KEY); } catch { /* nothing */ }
  window.dispatchEvent(new Event('buyer-session'));
}

export class ApiError extends Error {
  constructor(message, status, data) { super(message); this.status = status; this.data = data; }
}

async function raw(path, { method = 'GET', body, token } = {}) {
  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('No internet. Please check the connection and try again.', 0, null);
  }
  let data = null;
  try { data = await res.json(); } catch { /* empty body */ }
  if (!res.ok) {
    const first = data && typeof data === 'object' && !data.error && !data.detail && !data.message ? Object.values(data).flat()[0] : null;
    const msg = (data && (data.error || data.detail || data.message)) || first || 'Something went wrong. Please try again.';
    throw new ApiError(typeof msg === 'string' ? msg : 'Something went wrong. Please try again.', res.status, data);
  }
  return data;
}

let refreshing = null;
async function refresh() {
  const s = session();
  if (!s?.refresh) throw new ApiError('Please log in again.', 401, null);
  if (!refreshing) {
    refreshing = raw('/users/token/refresh/', { method: 'POST', body: { refresh: s.refresh } })
      .then((d) => { saveSession({ ...s, access: d.access, refresh: d.refresh || s.refresh }); return d.access; })
      .finally(() => { refreshing = null; });
  }
  return refreshing;
}

// Signed-in call: one retry with a fresh token, then the buyer logs in again.
export async function api(path, options = {}) {
  try {
    return await raw(path, { ...options, token: session()?.access });
  } catch (e) {
    if (e.status !== 401) throw e;
    let token;
    try { token = await refresh(); } catch { logout(); throw new ApiError('Please log in again.', 401, null); }
    return raw(path, { ...options, token });
  }
}

// Public call (shops, menus, search). Signed-in buyers send their login, because prices can depend on it;
// an old login never blocks the page.
export async function pub(path) {
  if (!session()?.access) return raw(path);
  try { return await api(path); } catch (e) { if (e.status === 401) return raw(path); throw e; }
}

export const money = (n) => `₹${(Math.round(Number(n || 0) * 100) / 100).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
