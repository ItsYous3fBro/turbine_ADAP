import { Link } from 'react-router-dom';
import { api, eur, fechaHora } from '../api';
import { useCarga, useSesion, Cargando, Vacio, Estado } from '../componentes';

/** CU-31: trabajo diario del empleado en un solo lugar. */
export default function Inicio() {
  const { usuario } = useSesion();
  const notif = useCarga(() => api.get('/notificaciones'), []);
  const facturas = useCarga(() => api.get('/facturas'), []);
  const pendientes = (facturas.datos || []).filter((f) => f.pendiente > 0);
  const vencidas = pendientes.filter((f) => f.estado === 'VENCIDA');
  const borradores = (facturas.datos || []).filter((f) => ['BORRADOR', 'APROBADA'].includes(f.estado));

  const leer = () => api.post('/notificaciones/leidas').then(notif.recargar);

  return (
    <>
      <div className="cabecera">
        <div>
          <h1>Hola, {usuario.nombre.split(' ')[0]}</h1>
          <p className="subtitulo">Tu trabajo pendiente de hoy</p>
        </div>
        <div className="acciones">
          <Link to="/facturas/nueva" className="boton naranja">+ Nueva factura</Link>
        </div>
      </div>
      <div className="kpis">
        <div className="kpi"><div className="v">{eur(pendientes.reduce((s, f) => s + f.pendiente, 0))}</div><div className="l">Pendiente de cobro ({pendientes.length} facturas)</div></div>
        <div className="kpi"><div className="v">{vencidas.length}</div><div className="l">Facturas vencidas</div></div>
        <div className="kpi"><div className="v">{borradores.length}</div><div className="l">Borradores y facturas aprobadas sin emitir</div></div>
      </div>
      <div className="rejilla-2">
        <div className="tarjeta">
          <h2>Avisos <button className="boton fantasma peq" onClick={leer}>Marcar como leídos</button></h2>
          <Cargando {...notif} />
          {notif.datos?.lista.length === 0 && <Vacio>No tienes avisos.</Vacio>}
          {notif.datos?.lista.map((n) => (
            <div key={n.id} className={`notif ${n.leida ? '' : 'nueva'}`}>
              <div className="punto" />
              <div style={{ flex: 1 }}>
                <div>{n.mensaje}</div>
                <small className="tenue">{fechaHora(n.fecha)}</small>
                {n.facturaId && <> · <Link to={`/facturas/${n.facturaId}`}>ver factura</Link></>}
                {n.clienteId && <> · <Link to={`/clientes/${n.clienteId}`}>ver cliente</Link></>}
              </div>
            </div>
          ))}
        </div>
        <div className="tarjeta">
          <h2>Vencidas</h2>
          {vencidas.length === 0 && <Vacio>Ninguna factura vencida.</Vacio>}
          <table><tbody>
            {vencidas.map((f) => (
              <tr key={f.id}>
                <td><Link to={`/facturas/${f.id}`}>{f.numero}</Link><br /><small className="tenue">{f.cliente.nombre}</small></td>
                <td className="num">{eur(f.pendiente)}<br />{f.recordatoriosPausados && <Estado valor="PAUSADA" />}</td>
              </tr>
            ))}
          </tbody></table>
        </div>
      </div>
    </>
  );
}
