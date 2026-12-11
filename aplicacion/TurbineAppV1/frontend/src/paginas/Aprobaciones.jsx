import { Link } from 'react-router-dom';
import { api, eur, fechaHora } from '../api';
import { useCarga, useAccion, useSesion, Estado, Cargando, Vacio } from '../componentes';

/** CU-18 / CU-19: bandeja única de aprobación (interfaz Aprobable). */
export default function Aprobaciones() {
  const { usuario, admin } = useSesion();
  const a = useCarga(() => api.get('/aprobaciones'), []);
  const [ejecutar, ocupado] = useAccion();
  const resolver = (s, aprobar) => {
    const motivo = aprobar ? prompt('Comentario (opcional)') ?? undefined : prompt('Motivo del rechazo');
    if (motivo === undefined || (!aprobar && !motivo)) return;
    ejecutar(() => api.post(`/aprobaciones/${s.id}/resolver`, { aprobar, motivo }), aprobar ? 'Operación aprobada' : 'Operación rechazada').then(a.recargar);
  };
  return (
    <>
      <div className="cabecera"><div><h1>Aprobaciones</h1><p className="subtitulo">CU-18 Retener para aprobación · CU-19 Resolver · principio de los cuatro ojos</p></div></div>
      <Cargando {...a} />
      <div className="tarjeta">
        <h2>Pendientes</h2>
        {a.datos?.pendientes.length === 0 && <Vacio>No hay operaciones pendientes de aprobar.</Vacio>}
        <table><tbody>
          {a.datos?.pendientes.map((s) => {
            const propia = s.creadaPor.id === usuario.id;
            return (
              <tr key={s.id}>
                <td><Link to={`/facturas/${s.facturaId}`}><strong>{s.rectificativa ? 'Rectificativa' : 'Factura'}</strong></Link> · {s.cliente.nombre}<br />
                  <small className="tenue">{s.motivo} · pedida por {s.creadaPor.nombre} el {fechaHora(s.fechaSolicitud)}</small></td>
                <td className="num"><strong>{eur(s.total)}</strong></td>
                <td className="num">
                  {!admin ? <span className="tenue">La resuelve un administrador</span>
                    : propia ? <span className="estado aviso">La creaste tú: debe aprobarla otra persona</span>
                    : <>
                        <button className="boton peligro peq" disabled={ocupado} onClick={() => resolver(s, false)}>Rechazar</button>{' '}
                        <button className="boton naranja peq" disabled={ocupado} onClick={() => resolver(s, true)}>Aprobar</button>
                      </>}
                </td>
              </tr>
            );
          })}
        </tbody></table>
      </div>
      <div className="tarjeta">
        <h2>Resueltas recientemente</h2>
        {a.datos?.recientes.length === 0 && <Vacio>Ninguna.</Vacio>}
        <table><tbody>
          {a.datos?.recientes.map((s) => (
            <tr key={s.id}>
              <td><Link to={`/facturas/${s.facturaId}`}>{s.cliente.nombre}</Link> · {eur(s.total)}<br /><small className="tenue">{s.motivo}</small></td>
              <td><Estado valor={s.estado} /></td>
              <td className="tenue">{s.creadaPor.nombre} → {s.resueltaPor?.nombre}<br />{s.motivoDecision}</td>
            </tr>
          ))}
        </tbody></table>
      </div>
    </>
  );
}
