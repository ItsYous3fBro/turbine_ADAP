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

/** «hace 5 min», «hace 3 h», «ayer», o la fecha si es más antiguo (estilo de las listas del diseño). */
export const haceCuanto = (v) => {
  if (!v) return '';
  const min = Math.round((Date.now() - new Date(v).getTime()) / 60000);
  if (min < 1) return 'ahora mismo';
  if (min < 60) return `hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.round(h / 24);
  if (d === 1) return 'ayer';
  if (d < 7) return `hace ${d} días`;
  return new Date(v).toLocaleDateString('es-ES');
};
/** Días transcurridos desde una fecha (ISO); negativo si es futura. */
export const diasDesde = (v) => (v ? Math.floor((Date.now() - new Date(v.length === 10 ? v + 'T00:00:00' : v).getTime()) / 86400000) : null);
export const mesLargo = (ym) => {
  const [a, m] = ym.split('-').map(Number);
  return new Date(a, m - 1, 1).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
};
