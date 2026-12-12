import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, eur, fecha, fechaHora, haceCuanto } from '../api';
import { useCarga, useAccion, Estado, Cargando, Cabecera, Pestanas, TarjetaCab, Kpi, Caja, Confirmar, Icono, Vacio } from '../componentes';

const NOMBRES = { FACTURACION_RECURRENTE: 'Generación de facturas recurrentes', RECORDATORIOS_COBRO: 'Recordatorios de cobro' };

const nombreProceso = (p) => {
  const k = Object.keys(NOMBRES).find((x) => p.startsWith(x));
  return k ? `${NOMBRES[k]}${p.length > k.length ? ` · ${p.slice(k.length + 1, k.length + 8)}` : ''}` : p;
};

/** Pantallas 09.2 y 27 · Procesos del Planificador y cierre de periodo de facturación. */
export default function Procesos() {
  const p = useCarga(() => api.get('/procesos'), []);
  const [pestana, setPestana] = useState('procesos');
  return (
    <>
      <Cabecera migas={[['Inicio', '/']]} titulo="Procesos y periodos" subtitulo="El Planificador (actor Temporizador) lanza estos procesos solo; para la demo se pueden ejecutar a mano" />
      <Pestanas valor={pestana} onCambio={setPestana} opciones={[['procesos', 'Procesos automáticos'], ['periodo', 'Cierre de periodo']]} />
      <Cargando {...p} />
      {p.datos && pestana === 'procesos' && <ProcesosAutomaticos datos={p.datos} recargar={p.recargar} />}
      {p.datos && pestana === 'periodo' && <CierrePeriodo periodos={p.datos.periodos} recargar={p.recargar} />}
    </>
  );
}

function ProcesosAutomaticos({ datos, recargar }) {
  const [ejecutar, ocupado] = useAccion();
  const [mes, setMes] = useState(new Date().toISOString().slice(0, 7));
  const ultima = (proc) => datos.ejecuciones.find((e) => e.proceso.startsWith(proc));
  const fila = (proc, cu, cuando, control) => {
    const u = ultima(proc);
    return (
      <div className="item">
        <div className="circulo"><Icono n="reloj" t={18} /></div>
        <div className="cuerpo">
          <b>{NOMBRES[proc]}</b> <span className="tenue">· {cu}</span>
          <small>{cuando} · {u ? `última ejecución ${haceCuanto(u.inicio)}` : 'sin ejecuciones'}</small>
        </div>
        {u && <Estado valor={u.completa ? 'COMPLETA' : 'INCOMPLETA'} />}
        {control}
      </div>
    );
  };
  return (
    <>
      <div className="tarjeta">
        <TarjetaCab icono="procesos" titulo="Procesos automáticos" sub="Estado de las últimas ejecuciones" />
        {fila('FACTURACION_RECURRENTE', 'CU-16', 'Día 1 de cada mes a las 06:00; si se repite no duplica facturas',
          <div className="acciones">
            <input type="month" value={mes} onChange={(e) => setMes(e.target.value)} style={{ width: 'auto' }} aria-label="Mes a facturar" />
            <button className="boton" disabled={ocupado} onClick={() => ejecutar(() => api.post('/procesos/recurrentes', { mes }), (r) => r.resumen).then(recargar)}>Ejecutar ahora</button>
          </div>)}
        {fila('RECORDATORIOS_COBRO', 'CU-27', 'Cada día a las 08:00; omite facturas con recordatorios pausados o incobrables',
          <button className="boton" disabled={ocupado} onClick={() => ejecutar(() => api.post('/procesos/recordatorios'),
            (r) => `${r.enviados} recordatorios enviados · ${r.omitidosPorPausa} omitidos por pausa · ${r.fallidos} fallidos`).then(recargar)}>Ejecutar ahora</button>)}
      </div>
      <div className="tarjeta">
        <h2>Historial de ejecuciones</h2>
        <div className="tabla-caja"><table>
          <thead><tr><th>Proceso</th><th>Inicio</th><th>Resultado</th><th>Estado</th></tr></thead>
          <tbody>{datos.ejecuciones.map((e) => (
            <tr key={e.id}>
              <td>{nombreProceso(e.proceso)}</td><td style={{ whiteSpace: 'nowrap' }}>{fechaHora(e.inicio)}</td>
              <td><pre className="correo" style={{ margin: 0, padding: 8 }}>{e.resultado || '—'}</pre></td>
              <td><Estado valor={e.completa ? 'COMPLETA' : 'INCOMPLETA'} /></td>
            </tr>
          ))}</tbody>
        </table></div>
      </div>
    </>
  );
}

/** Pantalla 27 · Antes de cerrar se ve lo que queda pendiente; el cierre pide escribir CERRAR. */
function CierrePeriodo({ periodos, recargar }) {
  const facturas = useCarga(() => api.get('/facturas'), []);
  const abiertos = periodos.filter((x) => x.estado !== 'CERRADO');
  const [id, setId] = useState(String((abiertos[abiertos.length - 1] || periodos[0])?.id || ''));
  const [confirmar, setConfirmar] = useState(false);
  const [ejecutar, ocupado] = useAccion();
  const per = periodos.find((x) => String(x.id) === id);
  if (!per) return <Vacio>No hay periodos.</Vacio>;
  const fs = facturas.datos || [];
  const emitidas = fs.filter((f) => f.fechaEmision && f.fechaEmision >= per.fechaInicio && f.fechaEmision <= per.fechaFin);
  const pendientes = fs.filter((f) => ['BORRADOR', 'PENDIENTE_APROBACION', 'APROBADA'].includes(f.estado));
  const borradores = pendientes.filter((f) => f.estado === 'BORRADOR');
  const porAprobar = pendientes.filter((f) => f.estado !== 'BORRADOR');
  const ultimoCerrado = periodos.find((x) => x.estado === 'CERRADO');
  const nombre = new Date(per.fechaInicio + 'T00:00:00').toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });

  return (
    <>
      <div className="filtros" style={{ alignItems: 'center' }}>
        <select value={id} onChange={(e) => setId(e.target.value)} style={{ width: 240 }} aria-label="Periodo">
          {periodos.map((x) => <option key={x.id} value={x.id}>{fecha(x.fechaInicio)} – {fecha(x.fechaFin)}</option>)}
        </select>
        <Estado valor={per.estado} />
        {ultimoCerrado && <span className="tenue">Último periodo cerrado: {fecha(ultimoCerrado.fechaInicio)} – {fecha(ultimoCerrado.fechaFin)}</span>}
        <span style={{ marginLeft: 'auto' }} />
        <button className="boton peligro" disabled={per.estado === 'CERRADO'} onClick={() => setConfirmar(true)}><Icono n="candado" t={16} /> Cerrar periodo</button>
      </div>
      <div className="kpis">
        <Kpi icono="facturas" valor={emitidas.length} etiqueta="Emitidas" nota={`en ${nombre}`} />
        <Kpi icono="reloj" valor={borradores.length} etiqueta="Borradores" nota={borradores.length ? 'emitir o descartar' : 'ninguno'} notaTono={borradores.length ? 'mal' : 'ok'} />
        <Kpi icono="reloj" valor={porAprobar.length} etiqueta="Por aprobar o emitir" nota={porAprobar.length ? 'pendiente de otro administrador' : 'ninguna'} notaTono={porAprobar.length ? 'mal' : 'ok'} />
        <Kpi icono={per.estado === 'INCOMPLETO' ? 'error' : 'correcto'} tono={per.estado === 'INCOMPLETO' ? 'mal' : 'ok'} valor={per.estado === 'INCOMPLETO' ? 'Incompleto' : 'Completo'}
          etiqueta="Facturación recurrente" nota={per.estado === 'INCOMPLETO' ? 'vuelve a ejecutarla antes de cerrar' : 'sin fallos'} notaTono={per.estado === 'INCOMPLETO' ? 'mal' : 'ok'} />
      </div>
      {per.estado === 'CERRADO' && <Caja tipo="info">Periodo cerrado {per.cerradoPor && `por ${per.cerradoPor.nombre}`} el {fechaHora(per.cerradoEn)}. Ya no admite facturas con su fecha.</Caja>}
      {per.estado !== 'CERRADO' && pendientes.length > 0 && <Caja tipo="mal" titulo="Revisa lo pendiente antes de cerrar">Hay {borradores.length} borradores y {porAprobar.length} facturas por aprobar o emitir. Después del cierre no se podrán emitir con fecha de este periodo.</Caja>}
      <div className="tarjeta">
        <TarjetaCab icono="reloj" titulo="Pendiente de emitir o aprobar" />
        {pendientes.length === 0 ? <Vacio>No queda nada por emitir ni por aprobar.</Vacio> : pendientes.map((f) => (
          <div className="item" key={f.id}>
            <div className="cuerpo">{f.cliente.nombre}<small>{f.rectificativa ? 'Rectificativa' : 'Borrador'} #{f.id}</small></div>
            <b>{eur(f.total)}</b><Estado valor={f.estado} />
            <Link to={`/facturas/${f.id}`} className="boton contorno peq">Abrir</Link>
          </div>
        ))}
      </div>
      {confirmar && (
        <Confirmar titulo={`Cerrar ${nombre}`} sub="Después no se podrán emitir ni rectificar facturas con fecha de este periodo" icono="candado" palabra="CERRAR"
          textoBoton="Cerrar periodo" ocupado={ocupado} onCerrar={() => setConfirmar(false)}
          onConfirmar={() => ejecutar(() => api.post(`/periodos/${per.id}/cerrar`), 'Periodo cerrado').then(() => { setConfirmar(false); recargar(); })}>
          <div className="tarjeta compacta fila" style={{ background: 'var(--superficie-2)' }}>
            <div><span className="tenue">Emitidas</span><br /><b>{emitidas.length}</b></div>
            <div><span className="tenue">Pendientes</span><br /><b className={pendientes.length ? 'naranja' : 'verde'}>{pendientes.length}</b></div>
            <div><span className="tenue">Recurrente</span><br /><b className={per.estado === 'INCOMPLETO' ? 'rojo' : 'verde'}>{per.estado === 'INCOMPLETO' ? 'Incompleta' : 'Completa'}</b></div>
          </div>
        </Confirmar>
      )}
    </>
  );
}
