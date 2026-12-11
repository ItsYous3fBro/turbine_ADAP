import { useState } from 'react';
import { api, fecha, fechaHora } from '../api';
import { useCarga, useAccion, Estado, Cargando } from '../componentes';

/** El Planificador lanza estos procesos solo; aquí se pueden lanzar a mano para la demo. */
export default function Procesos() {
  const p = useCarga(() => api.get('/procesos'), []);
  const [ejecutar, ocupado] = useAccion();
  const [mes, setMes] = useState(new Date().toISOString().slice(0, 7));
  return (
    <>
      <div className="cabecera"><div><h1>Procesos automáticos</h1><p className="subtitulo">Los lanza el Planificador (actor Temporizador); aquí se pueden ejecutar a mano</p></div></div>
      <div className="rejilla">
        <div className="tarjeta">
          <h2>CU-16 · Facturación recurrente</h2>
          <p className="tenue" style={{ marginBottom: 10 }}>Automático: el día 1 de cada mes a las 06:00. Emite una factura por suscripción activa; si se repite, no duplica.</p>
          <div className="fila">
            <input type="month" value={mes} onChange={(e) => setMes(e.target.value)} />
            <button className="boton naranja" disabled={ocupado} onClick={() => ejecutar(() => api.post('/procesos/recurrentes', { mes }), (r) => r.resumen).then(p.recargar)}>Ejecutar ahora</button>
          </div>
        </div>
        <div className="tarjeta">
          <h2>CU-27 · Recordatorios de cobro</h2>
          <p className="tenue" style={{ marginBottom: 10 }}>Automático: cada día a las 08:00. Marca las vencidas y avisa a los clientes, salvo las facturas con recordatorios pausados.</p>
          <button className="boton naranja" disabled={ocupado} onClick={() => ejecutar(() => api.post('/procesos/recordatorios'),
            (r) => `${r.enviados} recordatorios enviados · ${r.omitidosPorPausa} omitidos por pausa · ${r.fallidos} fallidos`).then(p.recargar)}>Enviar recordatorios ahora</button>
        </div>
      </div>
      <Cargando {...p} />
      <div className="tarjeta">
        <h2>CU-24 · Periodos de facturación</h2>
        <table><tbody>{p.datos?.periodos.map((x) => (
          <tr key={x.id}>
            <td>{fecha(x.fechaInicio)} – {fecha(x.fechaFin)}</td>
            <td><Estado valor={x.estado} /> {x.cerradoPor && <span className="tenue">por {x.cerradoPor.nombre}</span>}</td>
            <td className="num">{x.estado !== 'CERRADO' && <button className="boton sec peq" disabled={ocupado} onClick={() =>
              confirm('Un periodo cerrado ya no admite emisiones. ¿Cerrarlo?') && ejecutar(() => api.post(`/periodos/${x.id}/cerrar`), 'Periodo cerrado').then(p.recargar)}>Cerrar periodo</button>}</td>
          </tr>
        ))}</tbody></table>
      </div>
      <div className="tarjeta">
        <h2>Ejecuciones</h2>
        <table>
          <thead><tr><th>Proceso</th><th>Inicio</th><th>Resultado</th><th></th></tr></thead>
          <tbody>{p.datos?.ejecuciones.map((e) => (
            <tr key={e.id}>
              <td>{e.proceso}</td><td>{fechaHora(e.inicio)}</td>
              <td><pre className="correo" style={{ margin: 0, padding: 6 }}>{e.resultado || '—'}</pre></td>
              <td>{e.completa ? <span className="estado ok">Completa</span> : <span className="estado mal">Incompleta</span>}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}
