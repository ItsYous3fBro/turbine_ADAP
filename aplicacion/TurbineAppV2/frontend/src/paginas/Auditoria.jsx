import { useMemo, useState } from 'react';
import { api, fechaHora } from '../api';
import { useCarga, Cargando, Cabecera, TarjetaCab, Vacio, usePaginacion, PiePaginacion } from '../componentes';

const txt = (v) => (v ? Object.entries(v).map(([k, x]) => `${k}: ${x}`).join(' · ') : '—');
const bonito = (s) => s.replaceAll('_', ' ').toLowerCase().replace(/^./, (x) => x.toUpperCase());

/** Pantalla 09.1 · Registro de auditoría con filtros; solo lectura (la base de datos impide modificarlo o borrarlo). */
export default function Auditoria() {
  const lista = useCarga(() => api.get('/auditoria'), []);
  const [f, setF] = useState({ usuario: '', entidad: '', accion: '', fecha: '' });
  const todos = lista.datos || [];
  const opciones = (fn) => [...new Set(todos.map(fn))].sort();
  const visibles = useMemo(() => todos.filter((r) => (!f.usuario || (r.usuario?.nombre || 'Sistema') === f.usuario)
    && (!f.entidad || r.entidad === f.entidad) && (!f.accion || r.accion === f.accion)
    && (!f.fecha || r.fecha.slice(0, 10) === f.fecha)), [todos, f]);
  const p = usePaginacion(visibles, 15);
  const sel = (k, ops, etiq) => (
    <label className="filtro">{etiq}<select value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })}>
      <option value="">Todos</option>{ops.map((o) => <option key={o} value={o}>{k === 'usuario' ? o : bonito(o)}</option>)}
    </select></label>
  );
  return (
    <>
      <Cabecera migas={[['Configuración'], ['Supervisión']]} titulo="Registro de auditoría" subtitulo="Quién hizo qué y cuándo, con el valor anterior y el nuevo" />
      <div className="tarjeta">
        <TarjetaCab icono="auditoria" titulo="Actividad del sistema" sub="Registro de solo lectura" />
        <div className="filtros">
          {sel('usuario', opciones((r) => r.usuario?.nombre || 'Sistema'), 'Usuario')}
          {sel('entidad', opciones((r) => r.entidad), 'Entidad')}
          {sel('accion', opciones((r) => r.accion), 'Acción')}
          <label className="filtro">Fecha<input type="date" value={f.fecha} onChange={(e) => setF({ ...f, fecha: e.target.value })} /></label>
        </div>
        <Cargando {...lista} />
        <div className="tabla-caja">
          <table>
            <thead><tr><th>Fecha y hora</th><th>Usuario</th><th>Entidad</th><th>Acción</th><th>Valor anterior</th><th>Valor nuevo</th></tr></thead>
            <tbody>
              {p.visibles.map((r) => (
                <tr key={r.id}>
                  <td style={{ whiteSpace: 'nowrap' }}>{fechaHora(r.fecha)}</td>
                  <td>{r.usuario?.nombre || <span className="tenue">Sistema</span>}</td>
                  <td>{bonito(r.entidad)} #{r.entidadId}</td>
                  <td>{bonito(r.accion)}</td>
                  <td className="tenue" style={{ fontSize: 13 }}>{txt(r.valorAnterior)}</td>
                  <td style={{ fontSize: 13 }}>{txt(r.valorNuevo)}</td>
                </tr>
              ))}
              {lista.datos && visibles.length === 0 && <tr><td colSpan={6}><Vacio>Ningún registro con estos filtros.</Vacio></td></tr>}
            </tbody>
          </table>
          <PiePaginacion p={p} nombre="registros" />
        </div>
        <p className="tenue" style={{ fontSize: 13, marginTop: 10 }}>ⓘ El registro de auditoría no se puede modificar: un disparador de la base de datos impide UPDATE y DELETE.</p>
      </div>
    </>
  );
}
