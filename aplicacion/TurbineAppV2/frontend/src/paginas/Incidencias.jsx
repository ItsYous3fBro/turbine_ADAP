import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, fecha, fechaHora, hoyISO } from '../api';
import { useCarga, useAccion, useSesion, Estado, Modal, Cargando, Campo, Vacio, Cabecera, TarjetaCab, Caja, Icono, Confirmar } from '../componentes';

/** Pantalla 32 · CU-32: incidencias abiertas y cerradas, con recuento por prioridad. */
export function Incidencias() {
  const lista = useCarga(() => api.get('/incidencias'), []);
  const { admin } = useSesion();
  const nav = useNavigate();
  const [nueva, setNueva] = useState(false);
  const [f, setF] = useState({ estado: 'ABIERTA', responsable: '', q: '' });
  const todas = lista.datos || [];
  const abiertas = todas.filter((i) => i.estado === 'ABIERTA');
  const responsables = useMemo(() => [...new Map(todas.map((i) => [i.responsable.id, i.responsable])).values()], [todas]);
  const visibles = todas.filter((i) => (!f.estado || i.estado === f.estado) && (!f.responsable || String(i.responsable.id) === f.responsable)
    && (i.cliente.nombre + ' ' + (i.facturaNumero || '') + ' ' + i.descripcion).toLowerCase().includes(f.q.toLowerCase()));

  return (
    <>
      <Cabecera migas={[['Inicio', '/']]} titulo="Incidencias" subtitulo="Incidencias abiertas y cerradas de facturación y cobro">
        <button className="boton" onClick={() => setNueva(true)}><Icono n="mas" t={16} /> Nueva incidencia</button>
      </Cabecera>
      <div className="kpis" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 300px))' }}>
        {[['ALTA', 'mal'], ['MEDIA', 'aviso'], ['BAJA', 'info']].map(([p, tono]) => (
          <div key={p} className={`kpi kpi-simple kpi-borde ${tono}`} style={{ display: 'block' }}>
            <div className="tenue">Prioridad {p.toLowerCase()}</div>
            <div><span className={`v ${tono === 'info' ? '' : tono}`} style={{ color: tono === 'info' ? 'var(--info)' : undefined }}>{abiertas.filter((i) => i.prioridad === p).length}</span> <span className="tenue">abiertas</span></div>
          </div>
        ))}
      </div>
      <div className="filtros">
        <label className="filtro">Estado<select value={f.estado} onChange={(e) => setF({ ...f, estado: e.target.value })}>
          <option value="">Todas</option><option value="ABIERTA">Abiertas</option><option value="CERRADA">Cerradas</option>
        </select></label>
        {admin && <label className="filtro">Responsable<select value={f.responsable} onChange={(e) => setF({ ...f, responsable: e.target.value })}>
          <option value="">Todos</option>{responsables.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
        </select></label>}
        <label className="filtro buscar">Buscar<span style={{ position: 'relative' }}><Icono n="buscar" t={16} /><input placeholder="Cliente o factura" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} /></span></label>
      </div>
      <Cargando {...lista} />
      <div className="tabla-caja">
        <table>
          <thead><tr><th>Nº</th><th>Cliente</th><th>Descripción</th><th>Factura vinculada</th><th>Prioridad</th><th>Apertura</th><th>Estado</th><th></th></tr></thead>
          <tbody>
            {visibles.map((i) => (
              <tr key={i.id} className="clic" onClick={() => nav(`/incidencias/${i.id}`)}>
                <td>#{i.id}</td><td>{i.cliente.nombre}</td>
                <td style={{ maxWidth: 360 }}>{i.descripcion}</td>
                <td>{i.facturaNumero || <span className="tenue">—</span>}</td>
                <td><Estado valor={i.prioridad} /></td><td>{fecha(i.fechaApertura)}</td><td><Estado valor={i.estado} /></td>
                <td><span className="enlace-flecha">Ver ›</span></td>
              </tr>
            ))}
            {lista.datos && visibles.length === 0 && <tr><td colSpan={8}><Vacio>No hay incidencias con estos filtros.</Vacio></td></tr>}
          </tbody>
        </table>
      </div>
      {nueva && <ModalNuevaIncidencia onCerrar={() => setNueva(false)} onCreada={(r) => { setNueva(false); nav(`/incidencias/${r.id}`); }} />}
    </>
  );
}

/** Pantalla 33 · Hilo de comentarios (con notas privadas) y recordatorios de la factura afectada. */
export function IncidenciaDetalle() {
  const { id } = useParams();
  const lista = useCarga(() => api.get('/incidencias'), []);
  const i = lista.datos?.find((x) => String(x.id) === id);
  const factura = useCarga(() => (i?.facturaId ? api.get(`/facturas/${i.facturaId}`) : Promise.resolve(null)), [i?.facturaId]);
  const [texto, setTexto] = useState('');
  const [privado, setPrivado] = useState(false);
  const [cerrar, setCerrar] = useState(false);
  const [ejecutar, ocupado] = useAccion();
  if (!lista.datos) return <Cargando {...lista} />;
  if (!i) return <Caja tipo="mal">La incidencia no existe o no tienes acceso a ella.</Caja>;
  const abierta = i.estado === 'ABIERTA';
  const recargar = () => { lista.recargar(); factura.recargar(); };
  const pausa = factura.datos?.pausa;

  return (
    <>
      <Cabecera migas={[['Inicio', '/'], ['Incidencias', '/incidencias']]} titulo={`Incidencia #${i.id}`} insignia={<Estado valor={i.estado} />}
        subtitulo={[i.cliente.nombre, i.facturaNumero, `Prioridad ${i.prioridad.toLowerCase()}`, `Responsable: ${i.responsable.nombre}`].filter(Boolean).join(' · ')}>
        {abierta && <button className="boton" onClick={() => setCerrar(true)}>Cerrar incidencia</button>}
      </Cabecera>
      <div className="rejilla-2">
        <div className="tarjeta">
          <h2>Hilo de comentarios</h2>
          <div className="comentario">
            <span className="autor">Descripción</span><span className="tenue">{fechaHora(i.fechaApertura)}</span>
            <p style={{ marginTop: 4 }}>{i.descripcion}</p>
          </div>
          {i.comentarios.map((k) => (
            <div key={k.id} className={`comentario ${k.privado ? 'privado' : ''}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span><span className="autor">{k.autor.nombre}</span><span className="tenue">{fechaHora(k.fecha)}</span></span>
                {k.privado && <span className="estado aviso">Nota privada</span>}
              </div>
              <p style={{ marginTop: 4 }}>{k.texto}</p>
            </div>
          ))}
          {abierta ? (
            <>
              <Campo etiqueta="Responder"><textarea placeholder="Escribe un comentario…" value={texto} onChange={(e) => setTexto(e.target.value)} /></Campo>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="check" style={{ margin: 0 }}><input type="checkbox" checked={privado} onChange={(e) => setPrivado(e.target.checked)} /> Nota privada (solo la ven los empleados)</label>
                <button className="boton" disabled={!texto.trim() || ocupado} onClick={() => ejecutar(() => api.post(`/incidencias/${i.id}/comentarios`, { texto, privado }), 'Comentario publicado')
                  .then((r) => { if (r) { setTexto(''); setPrivado(false); recargar(); } })}>Publicar</button>
              </div>
            </>
          ) : <p className="tenue">Incidencia cerrada el {fechaHora(i.fechaCierre)}.</p>}
        </div>
        <div>
          {i.facturaId && (
            <div className="tarjeta">
              <TarjetaCab icono="campana" titulo="Recordatorios de cobro" />
              {pausa ? <span className="estado aviso">Pausados{pausa.fechaRevision && ` hasta ${fecha(pausa.fechaRevision)}`}</span>
                : <span className="estado ok">Activos</span>}
              <p style={{ margin: '10px 0 4px' }}>Factura <Link to={`/facturas/${i.facturaId}`}>{i.facturaNumero}</Link> · {i.cliente.nombre}</p>
              {pausa && <p className="tenue" style={{ fontSize: 13 }}>Motivo: {pausa.motivo}{pausa.incidenciaId && pausa.incidenciaId !== i.id && <> · <Link to={`/incidencias/${pausa.incidenciaId}`}>pausa de la incidencia #{pausa.incidenciaId}</Link></>}</p>}
              {pausa && <button className="boton sec ancho" style={{ marginTop: 14 }} disabled={ocupado}
                onClick={() => ejecutar(() => api.del(`/facturas/${i.facturaId}/pausa`), 'Recordatorios reanudados').then(recargar)}>Reanudar recordatorios</button>}
              {abierta && pausa && pausa.incidenciaId === i.id && <p className="tenue" style={{ fontSize: 12.5, marginTop: 8 }}>Al cerrar la incidencia, los recordatorios se reanudan solos.</p>}
            </div>
          )}
          <div className="tarjeta">
            <h2>Datos</h2>
            <dl className="datos" style={{ gridTemplateColumns: '110px 1fr' }}>
              <dt>Cliente</dt><dd><Link to={`/clientes/${i.cliente.id}`}>{i.cliente.nombre}</Link></dd>
              <dt>Prioridad</dt><dd><Estado valor={i.prioridad} /></dd>
              <dt>Responsable</dt><dd>{i.responsable.nombre}</dd>
              <dt>Apertura</dt><dd>{fechaHora(i.fechaApertura)}</dd>
            </dl>
          </div>
        </div>
      </div>
      {cerrar && <Confirmar titulo={`Cerrar incidencia #${i.id}`} icono="correcto" tono="info" textoBoton="Cerrar incidencia" ocupado={ocupado} onCerrar={() => setCerrar(false)}
        onConfirmar={() => ejecutar(() => api.post(`/incidencias/${i.id}/cerrar`), 'Incidencia cerrada; recordatorios reanudados').then(() => { setCerrar(false); recargar(); })}>
        <p className="tenue" style={{ marginBottom: 14 }}>Si la incidencia pausó los recordatorios de la factura, se reanudan al cerrarla.</p>
      </Confirmar>}
    </>
  );
}

/** Pantalla 17 · Alta de incidencia, con la opción de pausar los recordatorios de la factura afectada (CU-33). */
export function ModalNuevaIncidencia({ onCerrar, onCreada, clienteFijo }) {
  const clientes = useCarga(() => (clienteFijo ? Promise.resolve([]) : api.get('/clientes')), []);
  const [d, setD] = useState({ clienteId: clienteFijo ? String(clienteFijo.id) : '', facturaId: '', descripcion: '', prioridad: 'MEDIA', pausarRecordatorios: false, fechaRevision: '' });
  const ficha = useCarga(() => (clienteFijo ? Promise.resolve(clienteFijo) : d.clienteId ? api.get(`/clientes/${d.clienteId}`) : Promise.resolve(null)), [d.clienteId]);
  const [ejecutar, ocupado] = useAccion();
  const facturas = (ficha.datos?.facturas || []).filter((f) => f.numero);
  const guardar = () => ejecutar(() => api.post('/incidencias', {
    ...d, clienteId: Number(d.clienteId), facturaId: d.facturaId ? Number(d.facturaId) : null, fechaRevision: d.fechaRevision || null,
  }), 'Incidencia registrada').then((r) => r && onCreada(r));
  return (
    <Modal titulo="Nueva incidencia" sub={clienteFijo ? clienteFijo.nombreComercial : 'CU-32 · registrar una incidencia de facturación o cobro'} icono="incidencias" onCerrar={onCerrar}>
      {!clienteFijo && <Campo etiqueta="Cliente"><select value={d.clienteId} onChange={(e) => setD({ ...d, clienteId: e.target.value, facturaId: '' })}>
        <option value="">Elige…</option>{clientes.datos?.map((c) => <option key={c.id} value={c.id}>{c.nombreComercial}</option>)}
      </select></Campo>}
      <div className="fila">
        <Campo etiqueta="Factura (opcional)"><select value={d.facturaId} onChange={(e) => setD({ ...d, facturaId: e.target.value, pausarRecordatorios: e.target.value ? d.pausarRecordatorios : false })}>
          <option value="">Ninguna</option>{facturas.map((f) => <option key={f.id} value={f.id}>{f.numero}</option>)}
        </select></Campo>
        <Campo etiqueta="Prioridad"><select value={d.prioridad} onChange={(e) => setD({ ...d, prioridad: e.target.value })}><option value="BAJA">Baja</option><option value="MEDIA">Media</option><option value="ALTA">Alta</option></select></Campo>
      </div>
      <Campo etiqueta={<>Descripción <span className="req">*</span></>}><textarea value={d.descripcion} onChange={(e) => setD({ ...d, descripcion: e.target.value })} /></Campo>
      {d.facturaId && <label className="check"><input type="checkbox" checked={d.pausarRecordatorios} onChange={(e) => setD({ ...d, pausarRecordatorios: e.target.checked })} /> Afecta al cobro: pausar los recordatorios de la factura (CU-33)</label>}
      {d.pausarRecordatorios && <Campo etiqueta="Revisar la pausa el"><input type="date" min={hoyISO()} value={d.fechaRevision} onChange={(e) => setD({ ...d, fechaRevision: e.target.value })} /></Campo>}
      <div className="modal-pie"><button className="boton contorno" onClick={onCerrar}>Cancelar</button>
        <button className="boton" disabled={!d.clienteId || !d.descripcion || ocupado} onClick={guardar}>Registrar incidencia</button></div>
    </Modal>
  );
}
