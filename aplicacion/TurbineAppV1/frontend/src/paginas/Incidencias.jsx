import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, fechaHora, hoyISO } from '../api';
import { useCarga, useAccion, Estado, Modal, Cargando, Campo, Vacio } from '../componentes';

/** CU-32 Gestionar incidencia (+ CU-33 pausar recordatorios). */
export default function Incidencias() {
  const lista = useCarga(() => api.get('/incidencias'), []);
  const [ejecutar, ocupado] = useAccion();
  const [nueva, setNueva] = useState(false);
  const [comentario, setComentario] = useState({});
  return (
    <>
      <div className="cabecera">
        <div><h1>Incidencias</h1><p className="subtitulo">CU-32 Gestionar incidencia · CU-33 Pausar recordatorios</p></div>
        <div className="acciones"><button className="boton naranja" onClick={() => setNueva(true)}>+ Nueva incidencia</button></div>
      </div>
      <Cargando {...lista} />
      {lista.datos?.length === 0 && <div className="tarjeta"><Vacio>No hay incidencias.</Vacio></div>}
      {lista.datos?.map((i) => (
        <div className="tarjeta" key={i.id}>
          <h2>
            <span>#{i.id} · <Link to={`/clientes/${i.cliente.id}`}>{i.cliente.nombre}</Link>{i.facturaNumero && <> · <Link to={`/facturas/${i.facturaId}`}>{i.facturaNumero}</Link></>}</span>
            <span><Estado valor={i.prioridad === 'ALTA' ? 'VENCIDA' : null} /> <Estado valor={i.estado} /></span>
          </h2>
          <p>{i.descripcion}</p>
          <p className="tenue" style={{ marginTop: 4 }}>Prioridad {i.prioridad.toLowerCase()} · responsable {i.responsable.nombre} · abierta {fechaHora(i.fechaApertura)}{i.fechaCierre && ` · cerrada ${fechaHora(i.fechaCierre)}`}</p>
          {i.comentarios.map((k) => <div key={k.id} className="notif"><div className="punto" /><div><strong>{k.autor.nombre}</strong> {k.privado && <span className="estado gris">nota privada</span>}<br />{k.texto} <small className="tenue">· {fechaHora(k.fecha)}</small></div></div>)}
          {i.estado === 'ABIERTA' && (
            <div className="fila" style={{ marginTop: 10 }}>
              <input placeholder="Añadir comentario…" value={comentario[i.id] || ''} onChange={(e) => setComentario({ ...comentario, [i.id]: e.target.value })} style={{ flex: 4 }} />
              <button className="boton sec" disabled={ocupado || !comentario[i.id]} onClick={() => ejecutar(() => api.post(`/incidencias/${i.id}/comentarios`, { texto: comentario[i.id], privado: false })).then(() => { setComentario({ ...comentario, [i.id]: '' }); lista.recargar(); })}>Comentar</button>
              <button className="boton" disabled={ocupado} onClick={() => ejecutar(() => api.post(`/incidencias/${i.id}/cerrar`), 'Incidencia cerrada; recordatorios reanudados').then(lista.recargar)}>Cerrar incidencia</button>
            </div>
          )}
        </div>
      ))}
      {nueva && <ModalNueva onCerrar={() => setNueva(false)} onGuardar={(d) => ejecutar(() => api.post('/incidencias', d), 'Incidencia registrada').then((r) => { if (r) { setNueva(false); lista.recargar(); } })} />}
    </>
  );
}

function ModalNueva({ onCerrar, onGuardar }) {
  const clientes = useCarga(() => api.get('/clientes'), []);
  const [d, setD] = useState({ clienteId: '', facturaId: '', descripcion: '', prioridad: 'MEDIA', pausarRecordatorios: false, fechaRevision: '' });
  const ficha = useCarga(() => (d.clienteId ? api.get(`/clientes/${d.clienteId}`) : Promise.resolve(null)), [d.clienteId]);
  const facturas = (ficha.datos?.facturas || []).filter((f) => f.numero);
  return (
    <Modal titulo="Nueva incidencia" onCerrar={onCerrar}>
      <Campo etiqueta="Cliente"><select value={d.clienteId} onChange={(e) => setD({ ...d, clienteId: e.target.value, facturaId: '' })}>
        <option value="">Elige…</option>{clientes.datos?.map((c) => <option key={c.id} value={c.id}>{c.nombreComercial}</option>)}
      </select></Campo>
      <Campo etiqueta="Factura (opcional)"><select value={d.facturaId} onChange={(e) => setD({ ...d, facturaId: e.target.value })}>
        <option value="">Ninguna</option>{facturas.map((f) => <option key={f.id} value={f.id}>{f.numero}</option>)}
      </select></Campo>
      <Campo etiqueta="Descripción"><textarea value={d.descripcion} onChange={(e) => setD({ ...d, descripcion: e.target.value })} /></Campo>
      <Campo etiqueta="Prioridad"><select value={d.prioridad} onChange={(e) => setD({ ...d, prioridad: e.target.value })}><option>BAJA</option><option>MEDIA</option><option>ALTA</option></select></Campo>
      {d.facturaId && <label className="check"><input type="checkbox" checked={d.pausarRecordatorios} onChange={(e) => setD({ ...d, pausarRecordatorios: e.target.checked })} /> Afecta al cobro: pausar los recordatorios de la factura (CU-33)</label>}
      {d.pausarRecordatorios && <Campo etiqueta="Revisar la pausa el"><input type="date" min={hoyISO()} value={d.fechaRevision} onChange={(e) => setD({ ...d, fechaRevision: e.target.value })} /></Campo>}
      <div className="modal-pie"><button className="boton naranja" disabled={!d.clienteId || !d.descripcion} onClick={() => onGuardar({
        ...d, clienteId: Number(d.clienteId), facturaId: d.facturaId ? Number(d.facturaId) : null, fechaRevision: d.fechaRevision || null })}>Registrar</button></div>
    </Modal>
  );
}
