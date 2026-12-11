// Cliente HTTP de la API. La sesión va en la cookie (misma web, mismo origen).
async function peticion(metodo, url, cuerpo) {
  const r = await fetch('/api' + url, {
    method: metodo,
    credentials: 'same-origin',
    headers: cuerpo !== undefined ? { 'Content-Type': 'application/json' } : {},
    body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
  });
  if (r.status === 401 && url !== '/auth/login') {
    window.dispatchEvent(new Event('sesion-caducada'));
  }
  const texto = await r.text();
  const datos = texto ? JSON.parse(texto) : null;
  if (!r.ok) throw new Error((datos && datos.error) || `Error ${r.status}`);
  return datos;
}

export const api = {
  get: (u) => peticion('GET', u),
  post: (u, c = {}) => peticion('POST', u, c),
  put: (u, c) => peticion('PUT', u, c),
  del: (u) => peticion('DELETE', u),
};

export const eur = (v) =>
  v === null || v === undefined ? '—' : Number(v).toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });
export const fecha = (v) => (v ? new Date(v.length === 10 ? v + 'T00:00:00' : v).toLocaleDateString('es-ES') : '—');
export const fechaHora = (v) =>
  v ? new Date(v).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' }) : '—';
export const hoyISO = () => new Date().toISOString().slice(0, 10);
