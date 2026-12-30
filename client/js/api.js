// Tiny fetch wrapper that talks to the Express API and attaches the JWT.
window.api = (function () {
  const BASE = '/api';

  const getToken = () => localStorage.getItem('jt_token');
  const setSession = (token, user) => {
    localStorage.setItem('jt_token', token);
    localStorage.setItem('jt_user', JSON.stringify(user));
  };
  const clearSession = () => {
    localStorage.removeItem('jt_token');
    localStorage.removeItem('jt_user');
  };
  const getUser = () => {
    try { return JSON.parse(localStorage.getItem('jt_user')); } catch (e) { return null; }
  };

  async function request(path, options = {}) {
    const headers = { 'Content-Type': 'application/json' };
    const token = getToken();
    if (token) headers.Authorization = 'Bearer ' + token;

    const res = await fetch(BASE + path, {
      method: options.method || 'GET',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    });
    const data = await res.json().catch(() => ({}));

    if (res.status === 401 && token) {          // token expired / invalid
      clearSession();
      window.location.reload();
    }
    if (!res.ok) throw new Error(data.message || 'Something went wrong');
    return data;
  }

  return {
    getToken, setSession, clearSession, getUser,
    login: (body) => request('/auth/login', { method: 'POST', body }),
    register: (body) => request('/auth/register', { method: 'POST', body }),
    list: (params) => request('/applications?' + new URLSearchParams(params).toString()),
    stats: () => request('/applications/stats'),
    create: (body) => request('/applications', { method: 'POST', body }),
    update: (id, body) => request('/applications/' + id, { method: 'PUT', body }),
    setStatus: (id, status) => request('/applications/' + id + '/status', { method: 'PATCH', body: { status } }),
    remove: (id) => request('/applications/' + id, { method: 'DELETE' })
  };
})();
