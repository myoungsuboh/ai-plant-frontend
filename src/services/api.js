const BASE = '/api/v1';

function headers() {
  const token = localStorage.getItem('plant_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

async function handle(res) {
  if (!res.ok) {
    let body;
    try { body = await res.json(); } catch { body = { message: res.statusText }; }
    const err = new Error(body.message || 'Request failed');
    err.code = body.error;
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export const api = {
  get:  (path)        => fetch(BASE + path, { headers: headers() }).then(handle),
  post: (path, body)  => fetch(BASE + path, { method: 'POST', headers: headers(), body: JSON.stringify(body || {}) }).then(handle),
  put:  (path, body)  => fetch(BASE + path, { method: 'PUT',  headers: headers(), body: JSON.stringify(body || {}) }).then(handle)
};
