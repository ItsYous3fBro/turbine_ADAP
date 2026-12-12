import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, eur, fecha, fechaHora } from '../api';
import {
  useCarga, useAccion, useSesion, Estado, Modal, Cargando, Campo, Vacio, Cabecera, Pestanas, TarjetaCab, Caja, Icono,
  Confirmar, usePaginacion, PiePaginacion, etiqueta,
} from '../componentes';
import { ModalNuevaIncidencia } from './Incidencias';

const VACIO = { nombreComercial: '', razonSocial: '', identificadorFiscal: '', domicilio: '', pais: 'ES', representanteLegal: '', facturacionAnual: '', responsableId: '' };
const FUNCIONES = [['COMERCIAL', 'Comercial'], ['ADMINISTRACION', 'Administración'], ['IMPAGOS', 'Impagos']];

/** Pantallas 13 y 12.4: alta y edición con los datos fiscales a la izquierda y los contactos por función a la derecha. */
function FormCliente({ inicial, onGuardar, onCerrar, titulo, nuevo }) {
  const { admin } = useSesion();
  const cat = useCarga(() => api.get('/catalogos'), []);
  const [d, setD] = useState({ ...VACIO, ...inicial });
  const [contactos, setContactos] = useState(FUNCIONES.map(([f]) => ({ funcion: f, nombre: '', email: '' })));
  const [ejecutar, ocupado] = useAccion();
  const cambiar = (k) => (e) => setD({ ...d, [k]: e.target.value });
  const incompleto = !d.razonSocial || !d.identificadorFiscal || !d.domicilio || !d.pais;
  const guardar = (conSuscripcion) => {
    if (!d.nombreComercial) return;
    const cuerpo = { ...d, facturacionAnual: d.facturacionAnual === '' ? null : Number(d.facturacionAnual), responsableId: d.responsableId || null };
    ejecutar(async () => {
      const c = await onGuardar(cuerpo);
      if (nuevo) for (const k of contactos.filter((x) => x.nombre && x.email)) await api.post(`/clientes/${c.id}/contactos`, k);
      return c;
    }, 'Cliente guardado').then((r) => r && onCerrar(r, conSuscripcion));
  };
  return (
    <Modal titulo={titulo} sub="Completa los datos fiscales y los contactos de la empresa." onCerrar={() => onCerrar()} ancho={nuevo ? 980 : 620}>
      <div className={nuevo ? 'rejilla-mitad' : ''}>
        <div className="tarjeta" style={{ marginBottom: 0 }}>
          <h2>Datos fiscales y empresa</h2>
          <Campo etiqueta={<>Nombre comercial <span className="req">*</span></>}><input value={d.nombreComercial} onChange={cambiar('nombreComercial')} autoFocus /></Campo>
          <Campo etiqueta="Razón social"><input value={d.razonSocial || ''} onChange={cambiar('razonSocial')} /></Campo>
          <div className="fila">
            <Campo etiqueta="NIF / CIF (se comprueban duplicados)"><input value={d.identificadorFiscal || ''} onChange={cambiar('identificadorFiscal')} /></Campo>
            <Campo etiqueta="País (2 letras)"><input value={d.pais || ''} maxLength={2} onChange={cambiar('pais')} /></Campo>
          </div>
          <Campo etiqueta="Domicilio fiscal"><input value={d.domicilio || ''} onChange={cambiar('domicilio')} /></Campo>
          <div className="fila">
            <Campo etiqueta="Representante legal"><input value={d.representanteLegal || ''} onChange={cambiar('representanteLegal')} /></Campo>
            <Campo etiqueta="Facturación anual estimada (€)"><input type="number" step="0.01" value={d.facturacionAnual ?? ''} onChange={cambiar('facturacionAnual')} /></Campo>
          </div>
          {admin && (
            <Campo etiqueta="Responsable">
              <select value={d.responsableId || ''} onChange={cambiar('responsableId')}>
                <option value="">(yo)</option>
                {cat.datos?.usuarios.map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}
              </select>
            </Campo>
          )}
          {incompleto && <p className="naranja" style={{ fontSize: 13 }}>Si faltan datos fiscales, la ficha quedará incompleta y no se le podrá facturar.</p>}
        </div>
        {nuevo && (
          <div className="tarjeta" style={{ marginBottom: 0 }}>
            <h2>Contactos por función</h2>
            {contactos.map((k, i) => (
              <div key={k.funcion} style={{ marginBottom: 6 }}>
                <span className="tenue" style={{ fontSize: 13 }}>{FUNCIONES[i][1]}</span>
                <div className="fila" style={{ marginTop: 4 }}>
                  <input placeholder="Nombre" value={k.nombre} onChange={(e) => setContactos(contactos.map((x, j) => (j === i ? { ...x, nombre: e.target.value } : x)))} />
                  <input placeholder="correo@empresa.es" type="email" value={k.email} onChange={(e) => setContactos(contactos.map((x, j) => (j === i ? { ...x, email: e.target.value } : x)))} />
                </div>
              </div>
            ))}
            <p className="tenue" style={{ fontSize: 13, marginTop: 10 }}>Las facturas se envían a los contactos activos. Para probar un rebote (CU-26) usa un correo que contenga «rebote».</p>
          </div>
        )}
      </div>
      <div className="modal-pie" style={{ marginTop: 18 }}>
        <button type="button" className="boton contorno" onClick={() => onCerrar()} style={{ marginRight: 'auto' }}>Cancelar</button>
        <button className="boton" disabled={ocupado || !d.nombreComercial} onClick={() => guardar(false)}>Guardar cliente</button>
        {nuevo && <button className="boton" disabled={ocupado || !d.nombreComercial} onClick={() => guardar(true)}>Guardar y crear suscripción</button>}
      </div>
    </Modal>
  );
}

/** Pantalla 11 · Listado de clientes con filtros combinables. */
export function Clientes() {
  const { admin } = useSesion();
  const lista = useCarga(() => api.get('/clientes'), []);
  const [nuevo, setNuevo] = useState(false);
  const [f, setF] = useState({ q: '', estado: '', responsable: '', deuda: '' });
  const nav = useNavigate();
  const responsables = useMemo(() => [...new Map((lista.datos || []).map((c) => [c.responsable.id, c.responsable])).values()], [lista.datos]);
  const visibles = useMemo(() => (lista.datos || []).filter((c) =>
    (c.nombreComercial + ' ' + (c.identificadorFiscal || '')).toLowerCase().includes(f.q.toLowerCase())
    && (!f.estado || c.estado === f.estado)
    && (!f.responsable || String(c.responsable.id) === f.responsable)
    && (!f.deuda || (f.deuda === 'CON' ? c.deuda > 0 : c.deuda === 0))), [lista.datos, f]);
  const p = usePaginacion(visibles, 10);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  return (
    <>
      <Cabecera migas={[['Inicio', '/']]} titulo="Listado de clientes" subtitulo="Consulta y gestiona la cartera de empresas clientes">
        <button className="boton" onClick={() => setNuevo(true)}><Icono n="mas" t={16} /> Nuevo cliente</button>
      </Cabecera>
      <div className="filtros">
        <label className="filtro buscar">Buscar<span style={{ position: 'relative' }}><Icono n="buscar" t={16} /><input placeholder="Nombre o NIF" value={f.q} onChange={set('q')} /></span></label>
        <label className="filtro">Estado<select value={f.estado} onChange={set('estado')}>
          <option value="">Todos los estados</option>
          {['ACTIVO', 'INCOMPLETO', 'BAJA_PENDIENTE', 'DADO_DE_BAJA'].map((e) => <option key={e} value={e}>{etiqueta(e)}</option>)}
        </select></label>
        {admin && <label className="filtro">Responsable<select value={f.responsable} onChange={set('responsable')}>
          <option value="">Todos</option>{responsables.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
        </select></label>}
        <label className="filtro">Deuda<select value={f.deuda} onChange={set('deuda')}>
          <option value="">Todas</option><option value="CON">Con deuda</option><option value="SIN">Sin deuda</option>
        </select></label>
      </div>
      <Cargando {...lista} />
      <div className="tabla-caja">
        <table>
          <thead><tr><th>Empresa</th><th>NIF</th><th>Estado</th><th>Nivel</th><th>Responsable</th><th className="num">Deuda</th><th>Ficha</th></tr></thead>
          <tbody>
            {p.visibles.map((c) => (
              <tr key={c.id} className="clic" onClick={() => nav(`/clientes/${c.id}`)}>
                <td><strong>{c.nombreComercial}</strong></td>
                <td>{c.identificadorFiscal || <span className="tenue">—</span>}</td>
                <td><Estado valor={c.estado} /></td>
                <td>{c.nivel || <span className="tenue">sin suscripción</span>}</td>
                <td>{c.responsable.nombre}</td>
                <td className={`num ${c.deuda > 0 ? 'naranja' : ''}`}>{eur(c.deuda)}</td>
                <td><span className="enlace-flecha">Ver ficha ›</span></td>
              </tr>
            ))}
            {lista.datos && visibles.length === 0 && <tr><td colSpan={7}><Vacio>Ningún cliente cumple los filtros.</Vacio></td></tr>}
          </tbody>
        </table>
        <PiePaginacion p={p} nombre="clientes" />
      </div>
      {nuevo && <FormCliente nuevo titulo="Alta de cliente" onGuardar={(d) => api.post('/clientes', d)}
        onCerrar={(r, sus) => { setNuevo(false); if (r) nav(`/clientes/${r.id}${sus ? '?pestana=suscripcion' : ''}`); }} />}
    </>
  );
}

/** Pantalla 12 · Ficha de cliente con pestañas y barra de acciones. */
export function ClienteFicha() {
  const { id } = useParams();
  const { admin } = useSesion();
  const c = useCarga(() => api.get(`/clientes/${id}`), [id]);
  const [pestana, setPestana] = useState(new URLSearchParams(window.location.hash.split('?')[1]).get('pestana') || 'datos');
  const [modal, setModal] = useState(null);
  const [ejecutar, ocupado] = useAccion();
  const nav = useNavigate();
  if (!c.datos) return <Cargando {...c} />;
  const d = c.datos;
  const accion = (fn, msg) => ejecutar(fn, msg).then((r) => { c.recargar(); return r; });
  const activa = d.estado !== 'DADO_DE_BAJA';

  return (
    <>
      <Cabecera migas={[['Inicio', '/'], ['Clientes', '/clientes']]} titulo={d.razonSocial || d.nombreComercial} insignia={<Estado valor={d.estado} />}
        subtitulo={`${d.identificadorFiscal || 'Sin NIF'} · Responsable: ${d.responsable.nombre} · Cliente desde ${fecha(d.fechaAlta)}`} />
      <div className="barra-acciones">
        <button className="boton" onClick={() => setModal('editar')}><Icono n="editar" t={15} /> Editar datos</button>
        {activa && d.estado !== 'INCOMPLETO' && <button className="boton" onClick={() => nav(`/facturas/nueva?cliente=${d.id}`)}><Icono n="mas" t={15} /> Nueva factura</button>}
        {activa && <button className="boton" onClick={() => setPestana('suscripcion')}>Gestionar suscripción</button>}
        {['DADO_DE_BAJA', 'BAJA_PENDIENTE'].includes(d.estado)
          ? <button className="boton sec" disabled={ocupado} onClick={() => accion(() => api.post(`/clientes/${id}/reactivar`), 'Cliente reactivado')}>Reactivar cliente</button>
          : <button className="boton sec" onClick={() => setModal('baja')}>Dar de baja</button>}
        <button className="boton sec" onClick={() => setModal('incidencia')}>Nueva incidencia</button>
      </div>
      {!d.datosFiscalesCompletos && <Caja tipo="aviso" titulo="Ficha incompleta">Faltan datos fiscales: no se pueden emitir facturas a este cliente hasta completarlos.</Caja>}
      {d.estado === 'BAJA_PENDIENTE' && <Caja tipo="aviso" titulo="Baja pendiente">El cliente tiene {eur(d.deuda)} de deuda: la baja se completa cuando quede a cero (los recordatorios siguen activos).</Caja>}

      <Pestanas valor={pestana} onCambio={setPestana} opciones={[
        ['datos', 'Datos y contactos'], ['suscripcion', 'Suscripción'], ['facturas', 'Facturas', d.facturas.length],
        ['incidencias', 'Incidencias', d.incidencias.length], ['historial', 'Historial'],
      ]} />

      {pestana === 'datos' && <DatosYContactos d={d} accion={accion} ocupado={ocupado} />}
      {pestana === 'suscripcion' && <SuscripcionCliente d={d} accion={accion} ocupado={ocupado} />}
      {pestana === 'facturas' && <TablaFacturas facturas={d.facturas} sinCliente />}
      {pestana === 'incidencias' && (
        <div className="tabla-caja"><table>
          <thead><tr><th>Nº</th><th>Descripción</th><th>Factura</th><th>Prioridad</th><th>Apertura</th><th>Estado</th></tr></thead>
          <tbody>
            {d.incidencias.map((i) => (
              <tr key={i.id} className="clic" onClick={() => nav(`/incidencias/${i.id}`)}>
                <td>#{i.id}</td><td>{i.descripcion}</td><td>{i.facturaNumero || '—'}</td>
                <td><Estado valor={i.prioridad} /></td><td>{fecha(i.fechaApertura)}</td><td><Estado valor={i.estado} /></td>
              </tr>
            ))}
            {d.incidencias.length === 0 && <tr><td colSpan={6}><Vacio>Sin incidencias.</Vacio></td></tr>}
          </tbody>
        </table></div>
      )}
      {pestana === 'historial' && (
        <div className="tabla-caja"><table>
          <thead><tr><th>Fecha</th><th>Evento</th><th>Usuario</th></tr></thead>
          <tbody>
            {[...d.historial].reverse().map((h) => (
              <tr key={h.id}><td>{fechaHora(h.fecha)}</td><td>{h.accion.replaceAll('_', ' ').toLowerCase().replace(/^./, (x) => x.toUpperCase())}</td><td>{h.usuario?.nombre || 'Sistema'}</td></tr>
            ))}
            {d.historial.length === 0 && <tr><td colSpan={3}><Vacio>Sin eventos registrados.</Vacio></td></tr>}
          </tbody>
        </table></div>
      )}

      {modal === 'editar' && <FormCliente titulo="Editar datos del cliente" inicial={{ ...d, responsableId: admin ? d.responsable.id : '' }}
        onGuardar={(x) => api.put(`/clientes/${id}`, x)} onCerrar={() => { setModal(null); c.recargar(); }} />}
      {modal === 'baja' && (
        <Confirmar titulo="Baja de cliente" sub={`${d.nombreComercial} · gestión del estado de la cartera`} icono="clientes" tono={d.deuda > 0 ? 'aviso' : 'mal'}
          textoBoton="Confirmar baja" ocupado={ocupado} onCerrar={() => setModal(null)}
          onConfirmar={() => accion(() => api.post(`/clientes/${id}/baja`), (r) => (r.estado === 'BAJA_PENDIENTE' ? 'Baja pendiente: el cliente tiene deuda' : 'Cliente dado de baja')).then(() => setModal(null))}>
          <h4 style={{ fontSize: 16, fontWeight: 500, marginBottom: 6 }}>Comprobación de deuda</h4>
          {d.deuda > 0
            ? <><p className="naranja" style={{ fontSize: 18, marginBottom: 6 }}>Saldo pendiente: {eur(d.deuda)}</p><p className="tenue" style={{ marginBottom: 14 }}>La deuda mantiene al cliente en <b>baja pendiente</b> hasta que se cobre o se declare incobrable (R6).</p></>
            : <p className="verde" style={{ marginBottom: 14 }}>Sin deuda pendiente: la baja será inmediata. No se borra ningún dato.</p>}
        </Confirmar>
      )}
      {modal === 'incidencia' && <ModalNuevaIncidencia clienteFijo={d} onCerrar={() => setModal(null)} onCreada={(r) => { setModal(null); nav(`/incidencias/${r.id}`); }} />}
    </>
  );
}

function DatosYContactos({ d, accion, ocupado }) {
  const [contacto, setContacto] = useState(null);
  const activos = d.contactos.filter((k) => k.activo);
  return (
    <div className="rejilla-mitad" style={{ gridTemplateColumns: '1fr 1.4fr' }}>
      <div className="tarjeta">
        <h2>Datos fiscales</h2>
        <dl className="datos">
          <dt>Razón social</dt><dd>{d.razonSocial || '—'}</dd>
          <dt>NIF / CIF</dt><dd>{d.identificadorFiscal || '—'}</dd>
          <dt>Domicilio fiscal</dt><dd>{d.domicilio || '—'} {d.pais && `(${d.pais})`}</dd>
          <dt>Representante</dt><dd>{d.representanteLegal || '—'}</dd>
          <dt>Facturación anual</dt><dd>{eur(d.facturacionAnual)}</dd>
          <dt>Deuda pendiente</dt><dd className={d.deuda > 0 ? 'naranja' : ''}><strong>{eur(d.deuda)}</strong></dd>
        </dl>
      </div>
      <div className="tarjeta">
        <TarjetaCab titulo="Contactos por función">
          <button className="boton contorno peq" onClick={() => setContacto({ nombre: '', email: '', telefono: '', funcion: 'ADMINISTRACION' })}><Icono n="mas" t={14} /> Añadir</button>
        </TarjetaCab>
        {activos.length === 0 && <Caja tipo="aviso">Sin contactos activos: las facturas no se podrán enviar.</Caja>}
        {activos.map((k) => (
          <div className="item" key={k.id}>
            <div className="cuerpo">
              <small>{FUNCIONES.find((f) => f[0] === k.funcion)?.[1] || k.funcion}</small>
              <div>{k.nombre}</div>
              <small>{k.email}{k.telefono && ` · ${k.telefono}`}</small>
            </div>
            <button className="boton contorno peq" disabled={ocupado} onClick={() => accion(() => api.del(`/clientes/${d.id}/contactos/${k.id}`), 'Contacto desactivado')}>Desactivar</button>
          </div>
        ))}
      </div>
      {contacto && (
        <Modal titulo="Nuevo contacto" onCerrar={() => setContacto(null)}>
          <form onSubmit={(e) => { e.preventDefault(); accion(() => api.post(`/clientes/${d.id}/contactos`, contacto), 'Contacto añadido').then((r) => r && setContacto(null)); }}>
            <Campo etiqueta="Nombre"><input value={contacto.nombre} onChange={(e) => setContacto({ ...contacto, nombre: e.target.value })} required autoFocus /></Campo>
            <Campo etiqueta="Correo" ayuda="Para probar un rebote de correo (CU-26) usa una dirección que contenga «rebote».">
              <input type="email" value={contacto.email} onChange={(e) => setContacto({ ...contacto, email: e.target.value })} required /></Campo>
            <div className="fila">
              <Campo etiqueta="Teléfono"><input value={contacto.telefono} onChange={(e) => setContacto({ ...contacto, telefono: e.target.value })} /></Campo>
              <Campo etiqueta="Función">
                <select value={contacto.funcion} onChange={(e) => setContacto({ ...contacto, funcion: e.target.value })}>
                  {FUNCIONES.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                </select>
              </Campo>
            </div>
            <div className="modal-pie"><button className="boton" disabled={ocupado}>Añadir contacto</button></div>
          </form>
        </Modal>
      )}
    </div>
  );
}

/** Pantallas 14 y 14.3 · Suscripción actual, cambio de nivel e histórico. */
function SuscripcionCliente({ d, accion, ocupado }) {
  const cat = useCarga(() => api.get('/catalogos'), []);
  const [nivel, setNivel] = useState('');
  const [modal, setModal] = useState(null);
  const actual = d.suscripciones.find((s) => s.estado !== 'CANCELADA');
  const cambiarEstado = (estado, motivo) => accion(() => api.post(`/suscripciones/${actual.id}/estado`, { estado, motivo }),
    { PAUSADA: 'Suscripción pausada', ACTIVA: 'Suscripción reactivada', CANCELADA: 'Suscripción cancelada' }[estado]).then(() => setModal(null));
  return (
    <div className="rejilla-mitad">
      <div className="tarjeta">
        <h2>Suscripción actual</h2>
        {actual ? (
          <>
            <dl className="datos" style={{ marginBottom: 18 }}>
              <dt>Nivel</dt><dd>{actual.nivel}</dd>
              <dt>Cuota mensual</dt><dd>{eur(actual.cuota)}</dd>
              <dt>Estado</dt><dd><Estado valor={actual.estado} /></dd>
              <dt>Desde</dt><dd>{fecha(actual.fechaInicio)}</dd>
              {actual.motivoPausa && <><dt>Motivo de la pausa</dt><dd>{actual.motivoPausa}</dd></>}
            </dl>
            <div className="acciones">
              {actual.estado === 'ACTIVA' && <button className="boton" onClick={() => setModal('pausar')}><Icono n="pausa" t={16} /> Pausar</button>}
              {actual.estado === 'PAUSADA' && <button className="boton" disabled={ocupado} onClick={() => cambiarEstado('ACTIVA')}><Icono n="play" t={16} /> Reactivar</button>}
              <button className="boton peligro-contorno" onClick={() => setModal('cancelar')}>Cancelar suscripción</button>
            </div>
          </>
        ) : <Vacio>Sin suscripción activa.</Vacio>}
      </div>
      <div className="tarjeta">
        <h2>{actual ? 'Cambio de nivel' : 'Contratar suscripción'}</h2>
        {d.estado === 'DADO_DE_BAJA' ? <p className="tenue">El cliente está dado de baja.</p> : (
          <>
            <Campo etiqueta="Nivel de tarifa" ayuda={actual ? 'El cambio cierra la suscripción actual y abre una nueva desde hoy (el primer mes se prorratea).' : 'El alta a mitad de mes genera una factura de prorrateo (CU-10).'}>
              <select value={nivel} onChange={(e) => setNivel(e.target.value)}>
                <option value="">Elige un nivel…</option>
                {cat.datos?.niveles.map((n) => <option key={n.id} value={n.id} disabled={actual?.nivelId === n.id}>{n.nombre} · {eur(n.cuotaMensual)}/mes</option>)}
              </select>
            </Campo>
            <button className="boton" disabled={!nivel || ocupado} onClick={() => accion(() => api.post(`/clientes/${d.id}/suscripciones`, { nivelId: Number(nivel) }), 'Suscripción actualizada').then(() => setNivel(''))}>Aplicar</button>
          </>
        )}
        <h4 style={{ margin: '22px 0 8px', fontWeight: 500, fontSize: 16 }}>Histórico de suscripciones</h4>
        {d.suscripciones.map((s) => (
          <p key={s.id} className="tenue" style={{ marginBottom: 4 }}>{fecha(s.fechaInicio)} → {s.fechaFin ? fecha(s.fechaFin) : 'actual'} · {s.nivel} · {eur(s.cuota)}/mes · {etiqueta(s.estado)}</p>
        ))}
        {d.suscripciones.length === 0 && <p className="tenue">Sin suscripciones.</p>}
      </div>
      {modal === 'pausar' && <Confirmar titulo="Pausar suscripción" sub="No se facturará mientras esté pausada" icono="pausa" tono="info" motivo="Motivo de la pausa"
        textoBoton="Pausar" ocupado={ocupado} onCerrar={() => setModal(null)} onConfirmar={(m) => cambiarEstado('PAUSADA', m)} />}
      {modal === 'cancelar' && <Confirmar titulo="Cancelar suscripción" sub="Deja de facturarse a partir de hoy" textoBoton="Cancelar suscripción"
        ocupado={ocupado} onCerrar={() => setModal(null)} onConfirmar={() => cambiarEstado('CANCELADA')}>
        <p className="tenue" style={{ marginBottom: 14 }}>Las facturas ya emitidas no cambian.</p>
      </Confirmar>}
    </div>
  );
}

/** Tabla de facturas reutilizada en el listado y en la ficha del cliente (pantallas 20 y 12.2). */
export function TablaFacturas({ facturas, sinCliente, paginar = true }) {
  const nav = useNavigate();
  const p = usePaginacion(facturas, paginar ? 10 : 1000);
  return (
    <div className="tabla-caja">
      <table>
        <thead><tr><th>Nº factura</th>{!sinCliente && <th>Cliente</th>}<th>Tipo</th><th>Fecha</th><th>Vence</th><th className="num">Total</th><th className="num">Pendiente</th><th>Estado</th><th></th></tr></thead>
        <tbody>
          {p.visibles.map((f) => (
            <tr key={f.id} className="clic" onClick={() => nav(`/facturas/${f.id}`)}>
              <td>
                <strong className={f.numero ? '' : 'tenue'}>{f.numero || 'Borrador'}</strong>
                {f.rectificativa && <span className="etiqueta">rectificativa</span>}
                {f.migrada && <span className="etiqueta">migrada</span>}
                {f.incobrable && <span className="etiqueta mal">incobrable</span>}
              </td>
              {!sinCliente && <td>{f.cliente.nombre}</td>}
              <td>{f.tipo === 'RECURRENTE' ? <>Recurrente<span className="sub">{f.periodoServicio}</span></> : etiqueta(f.tipo)}</td>
              <td>{f.fechaEmision ? fecha(f.fechaEmision) : '—'}</td>
              <td>{f.fechaVencimiento ? fecha(f.fechaVencimiento) : '—'}</td>
              <td className="num">{eur(f.total)}</td>
              <td className={`num ${f.estado === 'VENCIDA' && f.pendiente > 0 ? 'rojo' : ''}`}>{f.pendiente > 0 ? eur(f.pendiente) : '—'}</td>
              <td><Estado valor={f.estado} />{f.recordatoriosPausados && <span className="etiqueta aviso">pausa</span>}</td>
              <td className="num"><span className="boton contorno peq">Ver</span></td>
            </tr>
          ))}
          {facturas.length === 0 && <tr><td colSpan={9}><Vacio>Sin facturas.</Vacio></td></tr>}
        </tbody>
      </table>
      {paginar && <PiePaginacion p={p} nombre="facturas" />}
    </div>
  );
}

export { Link };
