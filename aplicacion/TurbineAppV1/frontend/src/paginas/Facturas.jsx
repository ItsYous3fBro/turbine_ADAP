import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api, eur, fecha, fechaHora, hoyISO } from '../api';
import { useCarga, useAccion, useSesion, Estado, Modal, Cargando, Campo, Vacio, etiqueta } from '../componentes';
import { TablaFacturas } from './Clientes';

const ESTADOS = ['BORRADOR', 'PENDIENTE_APROBACION', 'APROBADA', 'ENVIADA', 'NO_NOTIFICADA', 'VENCIDA', 'PAGADA', 'RECTIFICADA', 'ANULADA'];

export function Facturas() {
  const [estado, setEstado] = useState('');
  const [q, setQ] = useState('');
  const lista = useCarga(() => api.get(`/facturas?estado=${estado}&q=${encodeURIComponent(q)}`), [estado, q]);
  return (
    <>
      <div className="cabecera">
        <div><h1>Facturas</h1><p className="subtitulo">CU-15 Crear · CU-17 Emitir · CU-20 Enviar · CU-22 Rectificar · CU-25 Consultar</p></div>
        <div className="acciones"><Link to="/facturas/nueva" className="boton naranja">+ Nueva factura</Link></div>
      </div>
      <div className="tarjeta">
        <div className="filtros">
          <input placeholder="Número o cliente…" value={q} onChange={(e) => setQ(e.target.value)} />
          <select value={estado} onChange={(e) => setEstado(e.target.value)}>
            <option value="">Todos los estados</option>
            {ESTADOS.map((e) => <option key={e} value={e}>{etiqueta(e)}</option>)}
          </select>
        </div>
        <Cargando {...lista} />
        {lista.datos && <TablaFacturas facturas={lista.datos} />}
      </div>
    </>
  );
}

const lineaVacia = () => ({ conceptoId: '', descripcion: '', cantidad: 1, precioUnitario: '', descuento: 0, impuesto: 21 });

/** CU-15: crear o editar una factura puntual. El borrador se guarda en el servidor. */
export function FacturaEditor() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const cat = useCarga(() => api.get('/catalogos'), []);
  const clientes = useCarga(() => api.get('/clientes'), []);
  const [clienteId, setClienteId] = useState(params.get('cliente') || '');
  const [vto, setVto] = useState('');
  const [lineas, setLineas] = useState([lineaVacia()]);
  const [ejecutar, ocupado] = useAccion();

  useEffect(() => {
    if (!id) return;
    api.get(`/facturas/${id}`).then((f) => {
      setClienteId(String(f.cliente.id));
      setVto(f.fechaVencimiento || '');
      setLineas(f.lineas.map((l) => ({ ...l, conceptoId: l.conceptoId || '' })));
    });
  }, [id]);

  const calc = useMemo(() => {
    let base = 0, imp = 0;
    for (const l of lineas) {
      const b = (Number(l.cantidad) || 0) * (Number(l.precioUnitario) || 0) * (1 - (Number(l.descuento) || 0) / 100);
      base += Math.round(b * 100) / 100;
      imp += Math.round(b * (Number(l.impuesto) || 0)) / 100;
    }
    return { base, imp, total: base + imp };
  }, [lineas]);

  const set = (i, k, v) => setLineas(lineas.map((l, j) => (j === i ? { ...l, [k]: v } : l)));
  const elegirConcepto = (i, cid) => {
    const c = cat.datos?.conceptos.find((x) => String(x.id) === cid);
    setLineas(lineas.map((l, j) => (j === i ? { ...l, conceptoId: cid, ...(c ? { descripcion: c.nombre, precioUnitario: c.precioBase, impuesto: c.impuesto } : {}) } : l)));
  };
  const cuerpo = () => ({
    clienteId: Number(clienteId),
    fechaVencimiento: vto || null,
    lineas: lineas.map((l) => ({ ...l, conceptoId: l.conceptoId ? Number(l.conceptoId) : null, cantidad: Number(l.cantidad), precioUnitario: Number(l.precioUnitario), descuento: Number(l.descuento), impuesto: Number(l.impuesto) })),
  });
  const guardar = () => (id ? api.put(`/facturas/${id}`, cuerpo()) : api.post('/facturas', cuerpo()));

  const soloGuardar = () => ejecutar(guardar, 'Borrador guardado').then((f) => f && nav(`/facturas/${f.id}`));
  const guardarYEmitir = () => ejecutar(async () => {
    const f = await guardar();
    try {
      return await api.post(`/facturas/${f.id}/confirmar`);
    } catch (e) {
      nav(`/facturas/${f.id}`);
      throw e;
    }
  }, (f) => (f.estado === 'PENDIENTE_APROBACION' ? 'Factura retenida: necesita aprobación de un administrador' : `Factura ${f.numero} emitida y enviada`))
    .then((f) => f && nav(`/facturas/${f.id}`));

  const umbral = cat.datos?.umbralImporteAtipico;
  return (
    <>
      <div className="cabecera">
        <div><h1>{id ? 'Editar borrador' : 'Nueva factura puntual'}</h1><p className="subtitulo">CU-15 Crear factura puntual</p></div>
      </div>
      <div className="tarjeta">
        <div className="fila">
          <Campo etiqueta="Cliente">
            <select value={clienteId} onChange={(e) => setClienteId(e.target.value)} disabled={!!id}>
              <option value="">Elige un cliente…</option>
              {clientes.datos?.filter((c) => c.estado !== 'DADO_DE_BAJA').map((c) => (
                <option key={c.id} value={c.id}>{c.nombreComercial}{c.estado === 'INCOMPLETO' ? ' (incompleto)' : ''}</option>
              ))}
            </select>
          </Campo>
          <Campo etiqueta="Vencimiento" ayuda={`Si lo dejas vacío: emisión + ${cat.datos?.plazoPagoDias ?? 30} días`}>
            <input type="date" value={vto} min={hoyISO()} onChange={(e) => setVto(e.target.value)} />
          </Campo>
        </div>
        <table>
          <thead><tr><th style={{ width: 170 }}>Concepto</th><th>Descripción</th><th style={{ width: 80 }}>Cant.</th><th style={{ width: 110 }}>Precio</th><th style={{ width: 80 }}>Dto. %</th><th style={{ width: 80 }}>IVA %</th><th className="num">Base</th><th></th></tr></thead>
          <tbody>
            {lineas.map((l, i) => (
              <tr key={i}>
                <td><select value={l.conceptoId} onChange={(e) => elegirConcepto(i, e.target.value)}>
                  <option value="">Libre</option>
                  {cat.datos?.conceptos.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                </select></td>
                <td><input value={l.descripcion} onChange={(e) => set(i, 'descripcion', e.target.value)} /></td>
                <td><input type="number" min="0.01" step="0.01" value={l.cantidad} onChange={(e) => set(i, 'cantidad', e.target.value)} /></td>
                <td><input type="number" step="0.01" value={l.precioUnitario} onChange={(e) => set(i, 'precioUnitario', e.target.value)} /></td>
                <td><input type="number" min="0" max="100" value={l.descuento} onChange={(e) => set(i, 'descuento', e.target.value)} /></td>
                <td><select value={l.impuesto} onChange={(e) => set(i, 'impuesto', e.target.value)}>
                  {(cat.datos?.impuestos || ['21']).map((x) => <option key={x} value={x}>{x}</option>)}
                </select></td>
                <td className="num">{eur((Number(l.cantidad) || 0) * (Number(l.precioUnitario) || 0) * (1 - (Number(l.descuento) || 0) / 100))}</td>
                <td><button className="boton fantasma" onClick={() => setLineas(lineas.filter((_, j) => j !== i))} disabled={lineas.length === 1}>✕</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        <button className="boton sec peq" style={{ marginTop: 10 }} onClick={() => setLineas([...lineas, lineaVacia()])}>+ Añadir línea</button>
        <div className="totales">
          <div><span>Base imponible</span><span>{eur(calc.base)}</span></div>
          <div><span>Impuestos</span><span>{eur(calc.imp)}</span></div>
          <div className="grande"><span>Total</span><span>{eur(calc.total)}</span></div>
        </div>
        {umbral && calc.total >= umbral && <div className="aviso-caja" style={{ marginTop: 12 }}>El total supera el umbral de {eur(umbral)}: al confirmar, la factura quedará <b>retenida</b> hasta que la apruebe otro administrador (CU-18).</div>}
        <div className="modal-pie" style={{ marginTop: 16 }}>
          <button className="boton sec" onClick={() => nav(-1)}>Cancelar</button>
          <button className="boton" disabled={ocupado || !clienteId} onClick={soloGuardar}>Guardar borrador</button>
          <button className="boton naranja" disabled={ocupado || !clienteId} onClick={guardarYEmitir}>Confirmar y emitir</button>
        </div>
      </div>
    </>
  );
}

export function FacturaFicha() {
  const { id } = useParams();
  const { admin } = useSesion();
  const nav = useNavigate();
  const f = useCarga(() => api.get(`/facturas/${id}`), [id]);
  const [ejecutar, ocupado] = useAccion();
  const [modal, setModal] = useState(null);
  const [ultimoPago, setUltimoPago] = useState(null);
  if (!f.datos) return <Cargando {...f} />;
  const d = f.datos;
  const hacer = (fn, msg) => ejecutar(fn, msg).then((r) => { f.recargar(); return r; });
  const cobrable = d.pendiente > 0;

  const pagarConTarjeta = (importe, repetir = false) => {
    const aviso = repetir ? ultimoPago : { idPago: 'pi_' + Math.random().toString(36).slice(2, 12), importe, moneda: 'EUR', referenciaFactura: d.numero };
    setUltimoPago(aviso);
    return hacer(() => api.post('/externos/pasarela/webhook', aviso), (r) => r.mensaje);
  };

  return (
    <>
      <div className="cabecera">
        <div>
          <h1>{d.original ? 'Factura rectificativa' : 'Factura'} {d.numero || <span className="tenue">(sin número)</span>} <Estado valor={d.estado} /></h1>
          <p className="subtitulo">
            <Link to={`/clientes/${d.cliente.id}`}>{d.cliente.nombre}</Link> · {d.tipo === 'RECURRENTE' ? `Recurrente (${d.periodoServicio})` : 'Puntual'}
            {d.creadaPor && <> · creada por {d.creadaPor.nombre}</>}
          </p>
        </div>
        <div className="acciones">
          {d.estado === 'BORRADOR' && <>
            <button className="boton peligro" disabled={ocupado} onClick={() => confirm('¿Eliminar el borrador?') && ejecutar(() => api.del(`/facturas/${id}`), 'Borrador eliminado').then(() => nav('/facturas'))}>Eliminar</button>
            <Link className="boton sec" to={`/facturas/${id}/editar`}>Editar</Link>
          </>}
          {['BORRADOR', 'APROBADA'].includes(d.estado) &&
            <button className="boton naranja" disabled={ocupado} onClick={() => hacer(() => api.post(`/facturas/${id}/confirmar`),
              (r) => (r.estado === 'PENDIENTE_APROBACION' ? 'Retenida para aprobación' : `Factura ${r.numero} emitida y enviada`))}>
              {d.estado === 'APROBADA' ? 'Emitir factura aprobada' : 'Confirmar y emitir'}</button>}
          {d.pdfDisponible && <a className="boton sec" href={`/api/facturas/${id}/pdf`} target="_blank" rel="noreferrer">Ver PDF</a>}
          {d.numero && !['ANULADA'].includes(d.estado) && <button className="boton sec" disabled={ocupado} onClick={() => hacer(() => api.post(`/facturas/${id}/reenviar`), 'Factura reenviada')}>Reenviar</button>}
          {cobrable && <button className="boton" disabled={ocupado} onClick={() => setModal('pago')}>Pago con tarjeta (simulado)</button>}
          {cobrable && (d.pausa
            ? <button className="boton sec" disabled={ocupado} onClick={() => hacer(() => api.del(`/facturas/${id}/pausa`), 'Recordatorios reanudados')}>Reanudar recordatorios</button>
            : <button className="boton sec" disabled={ocupado} onClick={() => setModal('pausa')}>Pausar recordatorios</button>)}
          {admin && d.numero && !d.original && !['ANULADA'].includes(d.estado) &&
            <button className="boton peligro" disabled={ocupado} onClick={() => setModal('rectificar')}>Rectificar / anular</button>}
        </div>
      </div>

      {d.estado === 'PENDIENTE_APROBACION' && <div className="aviso-caja">Retenida para aprobación: {d.solicitudes[0]?.motivo}. La debe aprobar un administrador distinto de quien la creó.</div>}
      {d.estado === 'APROBADA' && <div className="info-caja">Aprobada por {d.solicitudes[0]?.resueltaPor?.nombre}. Ya se puede emitir.</div>}
      {d.estado === 'NO_NOTIFICADA' && <div className="error-caja">El envío falló (CU-26). Revisa los contactos del cliente y reenvía.</div>}
      {d.pausa && <div className="aviso-caja">Recordatorios pausados: {d.pausa.motivo} (revisión el {fecha(d.pausa.fechaRevision)}).</div>}
      {d.original && <div className="info-caja">Rectifica a la factura <Link to={`/facturas/${d.original.id}`}>{d.original.numero}</Link>{d.anulaTotalmente ? ' (anulación total)' : ''}. Motivo: {d.motivoRectificacion}</div>}
      {d.rectificativas.length > 0 && <div className="info-caja">Rectificada por: {d.rectificativas.map((r) => <Link key={r.id} to={`/facturas/${r.id}`} style={{ marginRight: 8 }}>{r.numero || '(borrador)'}</Link>)}</div>}

      <div className="rejilla-2">
        <div className="tarjeta">
          <h2>Líneas</h2>
          <table>
            <thead><tr><th>Descripción</th><th className="num">Cant.</th><th className="num">Precio</th><th className="num">Dto.</th><th className="num">IVA</th><th className="num">Base</th></tr></thead>
            <tbody>{d.lineas.map((l) => (
              <tr key={l.id}><td>{l.descripcion}</td><td className="num">{l.cantidad}</td><td className="num">{eur(l.precioUnitario)}</td><td className="num">{l.descuento}%</td><td className="num">{l.impuesto}%</td><td className="num">{eur(l.base)}</td></tr>
            ))}</tbody>
          </table>
          <div className="totales">
            <div><span>Base imponible</span><span>{eur(d.subtotal)}</span></div>
            <div><span>Impuestos</span><span>{eur(d.impuestos)}</span></div>
            <div className="grande"><span>Total</span><span>{eur(d.total)}</span></div>
            {d.numero && !d.original && <>
              <div><span>Cobrado</span><span>{eur(d.aplicado)}</span></div>
              <div className="grande"><span>Pendiente</span><span>{eur(d.pendiente)}</span></div>
            </>}
          </div>
        </div>
        <div className="tarjeta">
          <h2>Datos</h2>
          <dl className="datos" style={{ gridTemplateColumns: '110px 1fr' }}>
            <dt>Serie</dt><dd>{d.serie || '—'}</dd>
            <dt>Emisión</dt><dd>{fecha(d.fechaEmision)}</dd>
            <dt>Vencimiento</dt><dd>{fecha(d.fechaVencimiento)}</dd>
            <dt>Moneda</dt><dd>{d.moneda}</dd>
            {d.datosFiscalesEmitidos && <><dt>Facturado a</dt><dd>{d.datosFiscalesEmitidos.razonSocial}<br /><span className="tenue">{d.datosFiscalesEmitidos.identificadorFiscal} · {d.datosFiscalesEmitidos.domicilio}</span></dd></>}
            {d.huellaPdf && <><dt>Huella PDF</dt><dd><code style={{ fontSize: 11, wordBreak: 'break-all' }}>{d.huellaPdf}</code></dd></>}
          </dl>
        </div>
      </div>

      {(d.conciliaciones.length > 0 || cobrable) && (
        <div className="tarjeta">
          <h2>Cobros aplicados (conciliación)</h2>
          {d.conciliaciones.length === 0 ? <Vacio>Aún no se ha cobrado nada.</Vacio> : (
            <table>
              <thead><tr><th>Fecha</th><th>Cobro</th><th>Origen</th><th className="num">Aplicado</th><th>Estado</th><th></th></tr></thead>
              <tbody>{d.conciliaciones.map((k) => (
                <tr key={k.id}>
                  <td>{fechaHora(k.fecha)}</td><td>{k.cobroReferencia}</td><td>{k.origen}</td><td className="num">{eur(k.importeAplicado)}</td>
                  <td><Estado valor={k.estado} />{k.estado === 'REVERTIDA' && <div className="tenue">por {k.revertidaPor?.nombre}: {k.motivoReversion}</div>}</td>
                  <td className="num">{admin && k.estado === 'VIGENTE' && <button className="boton fantasma peq" onClick={() => {
                    const m = prompt('Motivo de la reversión'); if (m) hacer(() => api.post(`/conciliaciones/${k.id}/revertir`, { motivo: m }), 'Conciliación revertida (queda en el histórico)');
                  }}>Revertir</button>}</td>
                </tr>
              ))}</tbody>
            </table>
          )}
          {ultimoPago && <p style={{ marginTop: 10 }}><button className="boton sec peq" onClick={() => pagarConTarjeta(null, true)}>Repetir el último aviso de la pasarela</button> <span className="tenue">para comprobar que no se duplica el cobro (idempotencia)</span></p>}
        </div>
      )}

      <div className="rejilla">
        <div className="tarjeta">
          <h2>Envíos</h2>
          {d.envios.length === 0 && <Vacio>Sin envíos.</Vacio>}
          {d.envios.map((e) => (
            <details key={e.id} style={{ marginBottom: 8 }}>
              <summary>{fechaHora(e.fecha)} · {e.tipo === 'FACTURA' ? 'Factura' : 'Recordatorio'} → {e.destinatarios} <Estado valor={e.resultado} /></summary>
              <pre className="correo">{e.contenido}</pre>
            </details>
          ))}
        </div>
        <div className="tarjeta">
          <h2>Historial (auditoría)</h2>
          <ul className="linea-tiempo">
            {d.historial.map((h) => (
              <li key={h.id}><strong>{h.accion.replaceAll('_', ' ').toLowerCase()}</strong> <span className="tenue">· {fechaHora(h.fecha)} · {h.usuario?.nombre || 'sistema'}</span></li>
            ))}
            {d.solicitudes.map((s) => (
              <li key={'s' + s.id}>Aprobación: <Estado valor={s.estado} /> {s.resueltaPor && <span className="tenue">por {s.resueltaPor.nombre} {s.motivoDecision && `(${s.motivoDecision})`}</span>}</li>
            ))}
          </ul>
        </div>
      </div>

      {modal === 'pago' && <ModalPago pendiente={d.pendiente} onCerrar={() => setModal(null)} onPagar={(imp) => pagarConTarjeta(imp).then(() => setModal(null))} />}
      {modal === 'pausa' && <ModalPausa onCerrar={() => setModal(null)} onPausar={(p) => hacer(() => api.post(`/facturas/${id}/pausa`, p), 'Recordatorios pausados').then(() => setModal(null))} />}
      {modal === 'rectificar' && <ModalRectificar factura={d} onCerrar={() => setModal(null)}
        onEnviar={(datos) => ejecutar(() => api.post(`/facturas/${id}/rectificar`, datos),
          (r) => (r.estado === 'PENDIENTE_APROBACION' ? 'Rectificativa retenida para aprobación' : `Rectificativa ${r.numero} emitida`))
          .then((r) => { if (r) { setModal(null); nav(`/facturas/${r.id}`); } })} />}
    </>
  );
}

function ModalPago({ pendiente, onCerrar, onPagar }) {
  const [importe, setImporte] = useState(pendiente);
  return (
    <Modal titulo="Pago con tarjeta (pasarela simulada)" onCerrar={onCerrar}>
      <div className="info-caja">Simula el aviso (webhook) que mandaría Stripe cuando el cliente paga. Prueba un importe menor para ver el <b>pago parcial</b>.</div>
      <Campo etiqueta="Importe pagado (€)"><input type="number" step="0.01" value={importe} onChange={(e) => setImporte(e.target.value)} /></Campo>
      <div className="modal-pie"><button className="boton naranja" onClick={() => onPagar(Number(importe))}>Pagar</button></div>
    </Modal>
  );
}

function ModalPausa({ onCerrar, onPausar }) {
  const [motivo, setMotivo] = useState('');
  const [revision, setRevision] = useState('');
  return (
    <Modal titulo="Pausar recordatorios (CU-33)" onCerrar={onCerrar}>
      <Campo etiqueta="Motivo"><input value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="p. ej. el cliente ha abierto una disputa" /></Campo>
      <Campo etiqueta="Fecha de revisión"><input type="date" min={hoyISO()} value={revision} onChange={(e) => setRevision(e.target.value)} /></Campo>
      <div className="modal-pie"><button className="boton naranja" onClick={() => onPausar({ motivo, fechaRevision: revision || null })}>Pausar</button></div>
    </Modal>
  );
}

function ModalRectificar({ factura, onCerrar, onEnviar }) {
  const [anula, setAnula] = useState(true);
  const [motivo, setMotivo] = useState('');
  const [lineas, setLineas] = useState([{ descripcion: 'Corrección: ', cantidad: 1, precioUnitario: '', descuento: 0, impuesto: 21 }]);
  const set = (i, k, v) => setLineas(lineas.map((l, j) => (j === i ? { ...l, [k]: v } : l)));
  return (
    <Modal titulo={`Rectificar ${factura.numero} (CU-22)`} onCerrar={onCerrar} ancho={680}>
      <div className="info-caja">Una factura emitida nunca se edita: se emite una <b>factura rectificativa</b> (serie R) que apunta a la original.</div>
      <label className="check"><input type="radio" checked={anula} onChange={() => setAnula(true)} /> Anulación total (misma factura en negativo)</label>
      <label className="check"><input type="radio" checked={!anula} onChange={() => setAnula(false)} /> Rectificación parcial (indica la diferencia; en negativo para abonar)</label>
      {!anula && lineas.map((l, i) => (
        <div className="fila" key={i}>
          <input value={l.descripcion} onChange={(e) => set(i, 'descripcion', e.target.value)} placeholder="Descripción" style={{ flex: 3 }} />
          <input type="number" value={l.cantidad} onChange={(e) => set(i, 'cantidad', e.target.value)} />
          <input type="number" step="0.01" value={l.precioUnitario} onChange={(e) => set(i, 'precioUnitario', e.target.value)} placeholder="Precio (p. ej. -50)" />
          <input type="number" value={l.impuesto} onChange={(e) => set(i, 'impuesto', e.target.value)} />
        </div>
      ))}
      <Campo etiqueta="Motivo"><input value={motivo} onChange={(e) => setMotivo(e.target.value)} required /></Campo>
      <div className="modal-pie">
        <button className="boton peligro" disabled={!motivo} onClick={() => onEnviar({
          motivo, anulaTotalmente: anula,
          lineas: anula ? null : lineas.map((l) => ({ ...l, cantidad: Number(l.cantidad), precioUnitario: Number(l.precioUnitario), impuesto: Number(l.impuesto), descuento: 0 })),
        })}>Emitir rectificativa</button>
      </div>
    </Modal>
  );
}
