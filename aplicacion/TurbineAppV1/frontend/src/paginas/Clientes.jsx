import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, eur, fecha } from '../api';
import { useCarga, useAccion, useSesion, Estado, Modal, Cargando, Campo, Vacio } from '../componentes';

const VACIO = { nombreComercial: '', razonSocial: '', identificadorFiscal: '', domicilio: '', pais: 'ES', representanteLegal: '', facturacionAnual: '', responsableId: '' };

function FormCliente({ inicial, onGuardar, onCerrar, titulo }) {
  const { admin } = useSesion();
  const cat = useCarga(() => api.get('/catalogos'), []);
  const [d, setD] = useState({ ...VACIO, ...inicial });
  const [ejecutar, ocupado] = useAccion();
  const cambiar = (k) => (e) => setD({ ...d, [k]: e.target.value });
  const guardar = (e) => {
    e.preventDefault();
    const cuerpo = { ...d, facturacionAnual: d.facturacionAnual === '' ? null : Number(d.facturacionAnual), responsableId: d.responsableId || null };
    ejecutar(() => onGuardar(cuerpo), 'Cliente guardado').then((r) => r && onCerrar(r));
  };
  return (
    <Modal titulo={titulo} onCerrar={() => onCerrar()}>
      <form onSubmit={guardar}>
        <Campo etiqueta="Nombre comercial *"><input value={d.nombreComercial} onChange={cambiar('nombreComercial')} required /></Campo>
        <div className="info-caja">Si faltan razón social, NIF, domicilio o país el cliente queda <b>Incompleto</b> y no se le puede facturar.</div>
        <div className="fila">
          <Campo etiqueta="Razón social"><input value={d.razonSocial || ''} onChange={cambiar('razonSocial')} /></Campo>
          <Campo etiqueta="NIF / CIF"><input value={d.identificadorFiscal || ''} onChange={cambiar('identificadorFiscal')} /></Campo>
        </div>
        <div className="fila">
          <Campo etiqueta="Domicilio"><input value={d.domicilio || ''} onChange={cambiar('domicilio')} /></Campo>
          <Campo etiqueta="País (2 letras)"><input value={d.pais || ''} maxLength={2} onChange={cambiar('pais')} /></Campo>
        </div>
        <div className="fila">
          <Campo etiqueta="Representante legal"><input value={d.representanteLegal || ''} onChange={cambiar('representanteLegal')} /></Campo>
          <Campo etiqueta="Facturación anual (€)"><input type="number" step="0.01" value={d.facturacionAnual ?? ''} onChange={cambiar('facturacionAnual')} /></Campo>
        </div>
        {admin && (
          <Campo etiqueta="Responsable">
            <select value={d.responsableId || ''} onChange={cambiar('responsableId')}>
              <option value="">(yo)</option>
              {cat.datos?.usuarios.map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}
            </select>
          </Campo>
        )}
        <div className="modal-pie">
          <button type="button" className="boton sec" onClick={() => onCerrar()}>Cancelar</button>
          <button className="boton naranja" disabled={ocupado}>Guardar</button>
        </div>
      </form>
    </Modal>
  );
}

export function Clientes() {
  const lista = useCarga(() => api.get('/clientes'), []);
  const [nuevo, setNuevo] = useState(false);
  const [filtro, setFiltro] = useState('');
  const nav = useNavigate();
  const visibles = (lista.datos || []).filter((c) =>
    (c.nombreComercial + ' ' + (c.identificadorFiscal || '')).toLowerCase().includes(filtro.toLowerCase()));
  return (
    <>
      <div className="cabecera">
        <div><h1>Clientes</h1><p className="subtitulo">CU-07 Gestionar cliente · CU-09 Gestionar suscripción</p></div>
        <div className="acciones"><button className="boton naranja" onClick={() => setNuevo(true)}>+ Nuevo cliente</button></div>
      </div>
      <div className="tarjeta">
        <div className="filtros"><input placeholder="Buscar por nombre o NIF…" value={filtro} onChange={(e) => setFiltro(e.target.value)} /></div>
        <Cargando {...lista} />
        <table>
          <thead><tr><th>Cliente</th><th>NIF</th><th>Nivel</th><th>Responsable</th><th>Estado</th><th className="num">Deuda</th></tr></thead>
          <tbody>
            {visibles.map((c) => (
              <tr key={c.id} className="clic" onClick={() => nav(`/clientes/${c.id}`)}>
                <td><strong>{c.nombreComercial}</strong></td>
                <td>{c.identificadorFiscal || <span className="tenue">—</span>}</td>
                <td>{c.nivel || <span className="tenue">sin suscripción</span>}</td>
                <td>{c.responsable.nombre}</td>
                <td><Estado valor={c.estado} /></td>
                <td className="num">{eur(c.deuda)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {lista.datos && visibles.length === 0 && <Vacio>No hay clientes.</Vacio>}
      </div>
      {nuevo && <FormCliente titulo="Nuevo cliente" onGuardar={(d) => api.post('/clientes', d)}
        onCerrar={(r) => { setNuevo(false); if (r) nav(`/clientes/${r.id}`); }} />}
    </>
  );
}

export function ClienteFicha() {
  const { id } = useParams();
  const c = useCarga(() => api.get(`/clientes/${id}`), [id]);
  const cat = useCarga(() => api.get('/catalogos'), []);
  const [ejecutar, ocupado] = useAccion();
  const [editar, setEditar] = useState(false);
  const [contacto, setContacto] = useState(null);
  const [nivel, setNivel] = useState('');
  const nav = useNavigate();
  if (!c.datos) return <Cargando {...c} />;
  const d = c.datos;
  const susActual = d.suscripciones.find((s) => s.estado !== 'CANCELADA');
  const accion = (fn, msg) => ejecutar(fn, msg).then((r) => { c.recargar(); return r; });

  return (
    <>
      <div className="cabecera">
        <div>
          <h1>{d.nombreComercial} <Estado valor={d.estado} /></h1>
          <p className="subtitulo">Cliente desde {fecha(d.fechaAlta)} · responsable {d.responsable.nombre}</p>
        </div>
        <div className="acciones">
          <button className="boton sec" onClick={() => setEditar(true)}>Editar datos</button>
          {d.estado !== 'DADO_DE_BAJA' && d.estado !== 'INCOMPLETO' &&
            <button className="boton naranja" onClick={() => nav(`/facturas/nueva?cliente=${d.id}`)}>+ Factura</button>}
          {['DADO_DE_BAJA', 'BAJA_PENDIENTE'].includes(d.estado)
            ? <button className="boton sec" disabled={ocupado} onClick={() => accion(() => api.post(`/clientes/${id}/reactivar`), 'Cliente reactivado')}>Reactivar</button>
            : <button className="boton peligro" disabled={ocupado} onClick={() => {
                if (confirm(`¿Dar de baja a ${d.nombreComercial}? No se borra ningún dato.` + (d.deuda > 0 ? `\nTiene ${eur(d.deuda)} pendientes: quedará en baja pendiente.` : '')))
                  accion(() => api.post(`/clientes/${id}/baja`), (r) => r.estado === 'BAJA_PENDIENTE' ? 'Baja pendiente: el cliente tiene deuda' : 'Cliente dado de baja');
              }}>Dar de baja</button>}
        </div>
      </div>
      {!d.datosFiscalesCompletos && <div className="aviso-caja">Faltan datos fiscales: no se pueden emitir facturas a este cliente hasta completarlos.</div>}
      <div className="rejilla">
        <div className="tarjeta">
          <h2>Datos fiscales</h2>
          <dl className="datos">
            <dt>Razón social</dt><dd>{d.razonSocial || '—'}</dd>
            <dt>NIF / CIF</dt><dd>{d.identificadorFiscal || '—'}</dd>
            <dt>Domicilio</dt><dd>{d.domicilio || '—'} {d.pais && `(${d.pais})`}</dd>
            <dt>Representante</dt><dd>{d.representanteLegal || '—'}</dd>
            <dt>Facturación anual</dt><dd>{eur(d.facturacionAnual)}</dd>
            <dt>Deuda pendiente</dt><dd><strong>{eur(d.deuda)}</strong></dd>
          </dl>
        </div>
        <div className="tarjeta">
          <h2>Suscripción</h2>
          {susActual ? (
            <>
              <p><strong>Nivel {susActual.nivel}</strong> · {eur(susActual.cuota)}/mes <Estado valor={susActual.estado} /></p>
              <p className="tenue">Desde {fecha(susActual.fechaInicio)} {susActual.motivoPausa && `· pausada: ${susActual.motivoPausa}`}</p>
              <div className="fila" style={{ marginTop: 12 }}>
                {susActual.estado === 'ACTIVA' && <button className="boton sec peq" onClick={() => {
                  const m = prompt('Motivo de la pausa'); if (m) accion(() => api.post(`/suscripciones/${susActual.id}/estado`, { estado: 'PAUSADA', motivo: m }), 'Suscripción pausada');
                }}>Pausar</button>}
                {susActual.estado === 'PAUSADA' && <button className="boton sec peq" onClick={() => accion(() => api.post(`/suscripciones/${susActual.id}/estado`, { estado: 'ACTIVA' }), 'Suscripción reactivada')}>Reactivar</button>}
                <button className="boton peligro peq" onClick={() => confirm('¿Cancelar la suscripción?') && accion(() => api.post(`/suscripciones/${susActual.id}/estado`, { estado: 'CANCELADA' }), 'Suscripción cancelada')}>Cancelar</button>
              </div>
            </>
          ) : <p className="tenue">Sin suscripción activa.</p>}
          {d.estado !== 'DADO_DE_BAJA' && (
            <div className="fila" style={{ marginTop: 14 }}>
              <select value={nivel} onChange={(e) => setNivel(e.target.value)}>
                <option value="">{susActual ? 'Cambiar de nivel…' : 'Contratar nivel…'}</option>
                {cat.datos?.niveles.map((n) => <option key={n.id} value={n.id}>{n.nombre} · {eur(n.cuotaMensual)}/mes</option>)}
              </select>
              <button className="boton peq" disabled={!nivel} onClick={() => accion(() => api.post(`/clientes/${id}/suscripciones`, { nivelId: Number(nivel) }), 'Suscripción actualizada').then(() => setNivel(''))}>Aplicar</button>
            </div>
          )}
          {d.suscripciones.length > 1 && (
            <details style={{ marginTop: 10 }}><summary className="tenue">Histórico ({d.suscripciones.length})</summary>
              {d.suscripciones.map((s) => <div key={s.id} className="tenue">{s.nivel} · {fecha(s.fechaInicio)} → {fecha(s.fechaFin)} · {s.estado}</div>)}
            </details>
          )}
        </div>
      </div>
      <div className="tarjeta">
        <h2>Contactos <button className="boton sec peq" onClick={() => setContacto({ nombre: '', email: '', telefono: '', funcion: 'ADMINISTRACION' })}>+ Añadir</button></h2>
        <table>
          <thead><tr><th>Nombre</th><th>Correo</th><th>Teléfono</th><th>Función</th><th></th></tr></thead>
          <tbody>
            {d.contactos.filter((k) => k.activo).map((k) => (
              <tr key={k.id}>
                <td>{k.nombre}</td><td>{k.email}</td><td>{k.telefono || '—'}</td><td>{k.funcion}</td>
                <td className="num"><button className="boton fantasma peq" onClick={() => accion(() => api.del(`/clientes/${id}/contactos/${k.id}`), 'Contacto desactivado')}>Quitar</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {d.contactos.filter((k) => k.activo).length === 0 && <Vacio>Sin contactos: las facturas no se podrán enviar.</Vacio>}
      </div>
      <div className="tarjeta">
        <h2>Facturas</h2>
        <TablaFacturas facturas={d.facturas} />
      </div>
      {d.incidencias.length > 0 && (
        <div className="tarjeta">
          <h2>Incidencias</h2>
          {d.incidencias.map((i) => <p key={i.id}><Estado valor={i.estado} /> #{i.id} · {i.descripcion} {i.facturaNumero && <span className="tenue">({i.facturaNumero})</span>}</p>)}
        </div>
      )}
      {editar && <FormCliente titulo="Editar cliente" inicial={{ ...d, responsableId: d.responsable.id }}
        onGuardar={(x) => api.put(`/clientes/${id}`, x)} onCerrar={() => { setEditar(false); c.recargar(); }} />}
      {contacto && (
        <Modal titulo="Nuevo contacto" onCerrar={() => setContacto(null)}>
          <form onSubmit={(e) => { e.preventDefault(); accion(() => api.post(`/clientes/${id}/contactos`, contacto), 'Contacto añadido').then((r) => r && setContacto(null)); }}>
            <Campo etiqueta="Nombre"><input value={contacto.nombre} onChange={(e) => setContacto({ ...contacto, nombre: e.target.value })} required /></Campo>
            <Campo etiqueta="Correo" ayuda="Para probar un rebote de correo (CU-26) usa una dirección que contenga «rebote».">
              <input type="email" value={contacto.email} onChange={(e) => setContacto({ ...contacto, email: e.target.value })} required /></Campo>
            <div className="fila">
              <Campo etiqueta="Teléfono"><input value={contacto.telefono} onChange={(e) => setContacto({ ...contacto, telefono: e.target.value })} /></Campo>
              <Campo etiqueta="Función">
                <select value={contacto.funcion} onChange={(e) => setContacto({ ...contacto, funcion: e.target.value })}>
                  <option>ADMINISTRACION</option><option>IMPAGOS</option><option>COMERCIAL</option>
                </select>
              </Campo>
            </div>
            <div className="modal-pie"><button className="boton naranja" disabled={ocupado}>Añadir</button></div>
          </form>
        </Modal>
      )}
    </>
  );
}

export function TablaFacturas({ facturas }) {
  const nav = useNavigate();
  if (!facturas.length) return <Vacio>Sin facturas.</Vacio>;
  return (
    <table>
      <thead><tr><th>Número</th><th>Cliente</th><th>Tipo</th><th>Emisión</th><th>Vencimiento</th><th>Estado</th><th className="num">Total</th><th className="num">Pendiente</th></tr></thead>
      <tbody>
        {facturas.map((f) => (
          <tr key={f.id} className="clic" onClick={() => nav(`/facturas/${f.id}`)}>
            <td><strong>{f.numero || <span className="tenue">(sin número)</span>}</strong>{f.rectificativa && <> <span className="estado gris">rectificativa</span></>}</td>
            <td>{f.cliente.nombre}</td>
            <td>{f.tipo === 'RECURRENTE' ? `Recurrente · ${f.periodoServicio || ''}` : f.tipo === 'PUNTUAL' ? 'Puntual' : f.tipo}</td>
            <td>{fecha(f.fechaEmision)}</td>
            <td>{fecha(f.fechaVencimiento)}</td>
            <td><Estado valor={f.estado} /> {f.recordatoriosPausados && <span className="estado aviso">recordatorios pausados</span>}</td>
            <td className="num">{eur(f.total)}</td>
            <td className="num">{f.pendiente > 0 ? <strong>{eur(f.pendiente)}</strong> : '—'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export { Link };
