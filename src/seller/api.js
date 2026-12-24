// Seller web: talks to the same server as the seller app, with the same login (phone + OTP).
// Tokens live in this browser only; "Log out" removes them.
const BASE = process.env.REACT_APP_API_URL || 'https://api.univerin.in/api';
const KEY = 'univerin_seller';

export function session() {
  try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; }
}
export function saveSession(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode: works until the tab closes */ }
}
export function logout() {
  try { localStorage.removeItem(KEY); } catch { /* nothing to remove */ }
}

export class ApiError extends Error {
  constructor(message, status) { super(message); this.status = status; }
}

async function raw(path, { method = 'GET', body, token } = {}) {
  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      // A FormData body (photo upload) sets its own Content-Type.
      headers: { ...(body instanceof FormData ? {} : { 'Content-Type': 'application/json' }), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('No internet. Please check the connection and try again.', 0);
  }
  let data = null;
  try { data = await res.json(); } catch { /* empty body */ }
  if (!res.ok) {
    // DRF field errors look like {"price": ["..."]}: show the first one.
    const first = data && typeof data === 'object' && !data.error && !data.detail ? Object.values(data).flat()[0] : null;
    const msg = (data && (data.error || data.detail || data.message)) || first || 'Something went wrong. Please try again.';
    throw new ApiError(typeof msg === 'string' ? msg : 'Something went wrong. Please try again.', res.status);
  }
  return data;
}

let refreshing = null;
async function refresh() {
  const s = session();
  if (!s?.refresh) throw new ApiError('Please log in again.', 401);
  if (!refreshing) {
    refreshing = raw('/users/token/refresh/', { method: 'POST', body: { refresh: s.refresh } })
      .then((d) => { saveSession({ ...s, access: d.access, refresh: d.refresh || s.refresh }); return d.access; })
      .finally(() => { refreshing = null; });
  }
  return refreshing;
}

// Signed-in call. One retry with a fresh token; if that fails too, the seller logs in again.
export async function api(path, options = {}) {
  const s = session();
  try {
    return await raw(path, { ...options, token: s?.access });
  } catch (e) {
    if (e.status !== 401) throw e;
    let token;
    try { token = await refresh(); } catch { logout(); window.dispatchEvent(new Event('seller-logout')); throw new ApiError('Please log in again.', 401); }
    return raw(path, { ...options, token });
  }
}

// Download a file (PDF statement) with the seller's login.
export async function downloadFile(path, filename) {
  const get = (token) => fetch(BASE + path, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  let res;
  try { res = await get(session()?.access); } catch { throw new ApiError('No internet. Please check the connection and try again.', 0); }
  if (res.status === 401) { const token = await refresh(); res = await get(token); }
  if (!res.ok) {
    let msg = 'Download failed. Please try again.';
    try { msg = (await res.json()).error || msg; } catch { /* not json */ }
    throw new ApiError(msg, res.status);
  }
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1000);
}

export const sendOtp = (phone) => raw('/users/send-login-otp/', { method: 'POST', body: { phone_number: phone } });
export const verifyOtp = (phone, otp) => raw('/users/verify-login-otp/', { method: 'POST', body: { phone_number: phone, otp } });
