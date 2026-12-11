import { api, fechaHora } from '../api';
import { useCarga, Cargando } from '../componentes';

/** Registro inalterable (la base de datos impide modificarlo o borrarlo). */
export default function Auditoria() {
  const lista = useCarga(() => api.get('/auditoria'), []);
  const txt = (v) => (v ? Object.entries(v).map(([k, x]) => `${k}: ${x}`).join(' · ') : '');
  return (
    <>
      <div className="cabecera"><div><h1>Auditoría</h1><p className="subtitulo">Quién hizo qué y cuándo, con el valor anterior y el nuevo · solo lectura</p></div></div>
      <div className="tarjeta">
        <Cargando {...lista} />
        <table>
          <thead><tr><th>Fecha</th><th>Usuario</th><th>Acción</th><th>Entidad</th><th>Antes</th><th>Después</th></tr></thead>
          <tbody>{lista.datos?.map((r) => (
            <tr key={r.id}>
              <td style={{ whiteSpace: 'nowrap' }}>{fechaHora(r.fecha)}</td>
              <td>{r.usuario?.nombre || <span className="tenue">sistema</span>}</td>
              <td><strong>{r.accion}</strong></td>
              <td>{r.entidad} #{r.entidadId}</td>
              <td className="tenue">{txt(r.valorAnterior)}</td>
              <td>{txt(r.valorNuevo)}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}
