import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api, eur, fecha, fechaHora, hoyISO, haceCuanto, diasDesde } from '../api';
import logo from '../assets/logo.png';
import {
  useCarga, useAccion, useSesion, Estado, Modal, Cargando, Campo, Vacio, etiqueta, Cabecera, TarjetaCab, Caja, Icono, Confirmar,
} from '../componentes';
import { TablaFacturas } from './Clientes';

const ESTADOS = ['BORRADOR', 'PENDIENTE_APROBACION', 'APROBADA', 'ENVIADA', 'NO_NOTIFICADA', 'VENCIDA', 'PAGADA', 'RECTIFICADA', 'ANULADA'];
const r2 = (x) => Math.round(x * 100) / 100;

/** Pantalla 20 · Facturas y estado de cobro, con filtros combinables y paginación. */
export function Facturas() {
  const lista = useCarga(() => api.get('/facturas'), []);
  const [f, setF] = useState({ q: '', estado: '', tipo: '', desde: '', hasta: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const visibles = useMemo(() => (lista.datos || []).filter((x) => {
    const q = f.q.trim().toLowerCase();
    return (!q || (x.numero || 'borrador').toLowerCase().includes(q) || x.cliente.nombre.toLowerCase().includes(q))
      && (!f.estado || (f.estado === 'INCOBRABLE' ? x.incobrable : x.estado === f.estado))
      && (!f.tipo || (f.tipo === 'RECTIFICATIVA' ? x.rectificativa : x.tipo === f.tipo && !x.rectificativa))
      && (!f.desde || (x.fechaEmision && x.fechaEmision >= f.desde))
      && (!f.hasta || (x.fechaEmision && x.fechaEmision <= f.hasta));
  }), [lista.datos, f]);
  const pendiente = visibles.reduce((s, x) => s + (x.pendiente || 0), 0);

  return (
    <>
      <Cabecera migas={[['Inicio', '/']]} titulo="Facturas" subtitulo="Estado de cada factura y lo que falta por cobrar">
        <Link to="/facturas/nueva" className="boton"><Icono n="mas" t={16} /> Nueva factura puntual</Link>
      </Cabecera>
      <div className="filtros">
        <label className="filtro buscar">Buscar<span style={{ position: 'relative' }}><Icono n="buscar" t={16} /><input placeholder="Número o cliente…" value={f.q} onChange={set('q')} /></span></label>
        <label className="filtro">Estado<select value={f.estado} onChange={set('estado')}>
          <option value="">Todos</option>{ESTADOS.map((e) => <option key={e} value={e}>{etiqueta(e)}</option>)}<option value="INCOBRABLE">Incobrable</option>
        </select></label>
        <label className="filtro">Tipo<select value={f.tipo} onChange={set('tipo')}>
          <option value="">Todos</option><option value="PUNTUAL">Puntual</option><option value="RECURRENTE">Recurrente</option>
          <option value="PRORRATEO">Prorrateo</option><option value="RECTIFICATIVA">Rectificativa</option>
        </select></label>
        <label className="filtro" style={{ minWidth: 150 }}>Emitida desde<input type="date" value={f.desde} onChange={set('desde')} /></label>
        <label className="filtro" style={{ minWidth: 150 }}>hasta<input type="date" value={f.hasta} onChange={set('hasta')} /></label>
      </div>
      <Cargando {...lista} />
      {lista.datos && <>
        <p className="tenue" style={{ marginBottom: 10 }}>{visibles.length} facturas · pendiente de cobro en la selección: <b className="naranja">{eur(pendiente)}</b></p>
        <TablaFacturas facturas={visibles} />
      </>}
    </>
  );
}

const lineaVacia = () => ({ conceptoId: '', descripcion: '', cantidad: 1, precioUnitario: '', descuento: 0, impuesto: 21 });

/** Importes de una lista de líneas, con el IVA agrupado por tipo (igual que el backend: redondeo por línea). */
export function calcular(lineas) {
  let bruto = 0, desc = 0;
  const iva = {};
  for (const l of lineas) {
    const b = (Number(l.cantidad) || 0) * (Number(l.precioUnitario) || 0);
    const base = r2(b * (1 - (Number(l.descuento) || 0) / 100));
    bruto += r2(b); desc += r2(b) - base;
    const t = Number(l.impuesto) || 0;
    iva[t] = (iva[t] || 0) + r2((base * t) / 100);
  }
  const base = r2(bruto - desc);
  const imp = r2(Object.values(iva).reduce((s, x) => s + x, 0));
  return { bruto: r2(bruto), desc: r2(desc), base, iva, imp, total: r2(base + imp) };
}

function avisoRetencion(cat, calc, lineas) {
  if (!cat) return null;
  if (calc.total >= cat.umbralImporteAtipico) return `El total (${eur(calc.total)}) supera el umbral de ${eur(cat.umbralImporteAtipico)}.`;
  const l = lineas.find((x) => Number(x.descuento) > cat.umbralDescuento);
  if (l) return `Hay un descuento del ${l.descuento} % (máximo sin aprobación: ${cat.umbralDescuento} %).`;
  return null;
}

/** Pantalla 22 · Nueva factura puntual: líneas a la izquierda y resumen fijo a la derecha. Se guarda como borrador. */
export function FacturaEditor() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const cat = useCarga(() => api.get('/catalogos'), []);
  const clientes = useCarga(() => api.get('/clientes'), []);
  const [clienteId, setClienteId] = useState(params.get('cliente') || '');
  const ficha = useCarga(() => (clienteId ? api.get(`/clientes/${clienteId}`) : Promise.resolve(null)), [clienteId]);
  const [vto, setVto] = useState('');
  const [lineas, setLineas] = useState([lineaVacia()]);
  const [guardadoEn, setGuardadoEn] = useState(null);
  const [ejecutar, ocupado] = useAccion();

  useEffect(() => {
    if (!id) return;
    api.get(`/facturas/${id}`).then((f) => {
      setClienteId(String(f.cliente.id));
      setVto(f.fechaVencimiento || '');
      setLineas(f.lineas.map((l) => ({ ...l, conceptoId: l.conceptoId || '' })));
    });
  }, [id]);

  const calc = useMemo(() => calcular(lineas), [lineas]);
  const set = (i, k, v) => setLineas(lineas.map((l, j) => (j === i ? { ...l, [k]: v } : l)));
  const anadirConcepto = (cid) => {
    const c = cat.datos?.conceptos.find((x) => String(x.id) === cid);
    if (!c) return;
    const nueva = { ...lineaVacia(), conceptoId: String(c.id), descripcion: c.nombre, precioUnitario: c.precioBase, impuesto: c.impuesto };
    const vacia = lineas.length === 1 && !lineas[0].descripcion && !lineas[0].precioUnitario;
    setLineas(vacia ? [nueva] : [...lineas, nueva]);
  };
  const cuerpo = () => ({
    clienteId: Number(clienteId),
    fechaVencimiento: vto || null,
    lineas: lineas.map((l) => ({ ...l, conceptoId: l.conceptoId ? Number(l.conceptoId) : null, cantidad: Number(l.cantidad), precioUnitario: Number(l.precioUnitario), descuento: Number(l.descuento), impuesto: Number(l.impuesto) })),
  });
  const guardar = () => (id ? api.put(`/facturas/${id}`, cuerpo()) : api.post('/facturas', cuerpo()));
  const soloGuardar = () => ejecutar(guardar, 'Borrador guardado').then((f) => { if (f) { setGuardadoEn(new Date()); if (!id) nav(`/facturas/${f.id}/editar`, { replace: true }); } });
  const continuar = () => ejecutar(guardar).then((f) => f && nav(`/facturas/${f.id}/vista-previa`));

  const plazo = cat.datos?.plazoPagoDias ?? 30;
  const retencion = avisoRetencion(cat.datos, calc, lineas);
  const cli = ficha.datos;
  const valido = clienteId && lineas.every((l) => l.descripcion && Number(l.cantidad) > 0 && l.precioUnitario !== '');

  return (
    <>
      <Cabecera migas={[['Facturas', '/facturas']]} titulo={id ? 'Editar borrador' : 'Nueva factura puntual'} subtitulo="Se guarda como borrador hasta que la emitas desde la vista previa" />
      <div className="rejilla-2">
        <div className="tarjeta">
          <div className="fila">
            <Campo etiqueta={<>Cliente <span className="req">*</span></>}>
              <select value={clienteId} onChange={(e) => setClienteId(e.target.value)} disabled={!!id}>
                <option value="">Elige un cliente…</option>
                {clientes.datos?.filter((c) => c.estado !== 'DADO_DE_BAJA').map((c) => (
                  <option key={c.id} value={c.id}>{c.nombreComercial}{c.estado === 'INCOMPLETO' ? ' (incompleto)' : ''}</option>
                ))}
              </select>
            </Campo>
            <Campo etiqueta="Fecha de emisión"><input value="Al emitir (hoy)" disabled /></Campo>
            <Campo etiqueta="Vencimiento"><input type="date" value={vto} min={hoyISO()} onChange={(e) => setVto(e.target.value)} /></Campo>
          </div>
          {cli && (cli.datosFiscalesCompletos
            ? <p className="verde" style={{ fontSize: 13, marginTop: -6, marginBottom: 14 }}>✓ Datos fiscales completos · {cli.identificadorFiscal} · {cli.contactos.filter((k) => k.activo).length} contactos para el envío</p>
            : <Caja tipo="aviso">A este cliente le faltan datos fiscales: puedes guardar el borrador pero no emitirlo.</Caja>)}
          {!vto && <p className="tenue" style={{ fontSize: 13, marginTop: -6, marginBottom: 14 }}>Sin vencimiento: se aplicará el plazo de pago configurado ({plazo} días desde la emisión).</p>}

          <h3 style={{ fontSize: 17, fontWeight: 500, margin: '6px 0 10px' }}>Líneas de la factura</h3>
          <table>
            <thead><tr><th>Concepto</th><th style={{ width: 80 }}>Cant.</th><th style={{ width: 115 }}>Precio unit.</th><th style={{ width: 80 }}>Dto. %</th><th style={{ width: 82 }}>IVA</th><th className="num">Importe</th><th></th></tr></thead>
            <tbody>
              {lineas.map((l, i) => (
                <tr key={i}>
                  <td><input value={l.descripcion} placeholder="Descripción" onChange={(e) => set(i, 'descripcion', e.target.value)} /></td>
                  <td><input type="number" min="0.01" step="0.01" value={l.cantidad} onChange={(e) => set(i, 'cantidad', e.target.value)} /></td>
                  <td><input type="number" step="0.01" value={l.precioUnitario} onChange={(e) => set(i, 'precioUnitario', e.target.value)} /></td>
                  <td><input type="number" min="0" max="100" value={l.descuento} onChange={(e) => set(i, 'descuento', e.target.value)} /></td>
                  <td><select value={l.impuesto} onChange={(e) => set(i, 'impuesto', e.target.value)}>
                    {(cat.datos?.impuestos || ['21']).map((x) => <option key={x} value={x}>{x} %</option>)}
                  </select></td>
                  <td className="num"><b>{eur(r2((Number(l.cantidad) || 0) * (Number(l.precioUnitario) || 0) * (1 - (Number(l.descuento) || 0) / 100)))}</b></td>
                  <td><button className="boton fantasma" aria-label="Quitar línea" onClick={() => setLineas(lineas.filter((_, j) => j !== i))} disabled={lineas.length === 1}><Icono n="cerrar" t={15} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="acciones" style={{ marginTop: 12 }}>
            <select value="" onChange={(e) => anadirConcepto(e.target.value)} style={{ width: 'auto' }}>
              <option value="">+ Añadir del catálogo</option>
              {cat.datos?.conceptos.map((c) => <option key={c.id} value={c.id}>{c.nombre} · {eur(c.precioBase)}</option>)}
            </select>
            <button className="boton fantasma" onClick={() => setLineas([...lineas, lineaVacia()])}><Icono n="mas" t={15} /> Línea libre</button>
          </div>
        </div>

        <div className="tarjeta pegajosa">
          <h2>Resumen</h2>
          <div className="resumen-linea"><span>Subtotal</span><span>{eur(calc.bruto)}</span></div>
          {calc.desc > 0 && <div className="resumen-linea"><span>Descuentos</span><span className="verde">−{eur(calc.desc)}</span></div>}
          <div className="resumen-linea"><span>Base imponible</span><span>{eur(calc.base)}</span></div>
          {Object.entries(calc.iva).map(([t, v]) => <div key={t} className="resumen-linea"><span>IVA ({t} %)</span><span>{eur(v)}</span></div>)}
          <div className="resumen-linea total"><span>Total</span><span>{eur(calc.total)}</span></div>
          {retencion && <Caja tipo="aviso" titulo="Necesitará aprobación">{retencion} Al emitirla quedará pendiente de que la apruebe otro administrador (CU-18).</Caja>}
          {guardadoEn && <p className="tenue" style={{ fontSize: 12.5, margin: '8px 0' }}>Guardado como borrador {haceCuanto(guardadoEn)}</p>}
          <button className="boton ancho" style={{ marginTop: 10 }} disabled={ocupado || !valido} onClick={continuar}>Continuar a vista previa</button>
          <button className="boton contorno ancho" style={{ marginTop: 8 }} disabled={ocupado || !clienteId} onClick={soloGuardar}>Guardar borrador</button>
          <button className="boton fantasma ancho" style={{ marginTop: 6 }} onClick={() => nav(-1)}>Cancelar</button>
        </div>
      </div>
    </>
  );
}

/** Documento con el aspecto del PDF, para revisar antes de emitir (el número se asigna al emitir). */
function HojaFactura({ d, cli }) {
  const calc = calcular(d.lineas);
  return (
    <div className="hoja-papel">
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <div>
          <div className="marca-doc"><img src={logo} alt="" style={{ width: 24, verticalAlign: -5, borderRadius: 4, marginRight: 6 }} />TurbineH</div>
          <div style={{ color: '#67728a', marginTop: 4 }}>TurbineH Servicios S.L.</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <h3>FACTURA</h3>
          <div><b>Nº:</b> {d.numero || 'se asigna al emitir'}</div>
          <div><b>Fecha:</b> {d.fechaEmision ? fecha(d.fechaEmision) : fecha(hoyISO())}</div>
          {d.fechaVencimiento && <div><b>Vence:</b> {fecha(d.fechaVencimiento)}</div>}
        </div>
      </div>
      <div className="bloque-cliente">
        <div style={{ color: '#67728a', fontSize: 11 }}>Facturar a</div>
        <b>{cli?.razonSocial || d.cliente.nombre}</b> · {cli?.identificadorFiscal}<br />{cli?.domicilio} {cli?.pais && `(${cli.pais})`}
      </div>
      <table>
        <thead><tr><th>Concepto</th><th className="num">Cant.</th><th className="num">Precio</th><th className="num">Dto.</th><th className="num">IVA</th><th className="num">Importe</th></tr></thead>
        <tbody>{d.lineas.map((l, i) => (
          <tr key={i}><td>{l.descripcion}</td><td className="num">{Number(l.cantidad)}</td><td className="num">{eur(l.precioUnitario)}</td>
            <td className="num">{Number(l.descuento)} %</td><td className="num">{Number(l.impuesto)} %</td>
            <td className="num">{eur(r2(l.cantidad * l.precioUnitario * (1 - l.descuento / 100)))}</td></tr>
        ))}</tbody>
      </table>
      <div className="tot">
        <div><span>Base imponible</span><span>{eur(calc.base)}</span></div>
        {Object.entries(calc.iva).map(([t, v]) => <div key={t}><span>IVA {t} %</span><span>{eur(v)}</span></div>)}
        <div style={{ fontWeight: 700, borderTop: '1px solid #dde3ec', marginTop: 4, paddingTop: 6 }}><span>Total</span><span>{eur(calc.total)}</span></div>
      </div>
      <p style={{ color: '#67728a', marginTop: 60, fontSize: 10.5 }}>Pago por transferencia en el plazo indicado. Documento firmado electrónicamente al emitirse (huella SHA-256).</p>
    </div>
  );
}

/** Pantalla 23 · Vista previa y envío: comprobar el documento antes de emitirlo. */
export function VistaPrevia() {
  const { id } = useParams();
  const nav = useNavigate();
  const f = useCarga(() => api.get(`/facturas/${id}`), [id]);
  const cat = useCarga(() => api.get('/catalogos'), []);
  const [ejecutar, ocupado] = useAccion();
  const cli = useCarga(() => (f.datos ? api.get(`/clientes/${f.datos.cliente.id}`) : Promise.resolve(null)), [f.datos?.cliente.id]);
  if (!f.datos) return <Cargando {...f} />;
  const d = f.datos;
  const retencion = avisoRetencion(cat.datos, calcular(d.lineas), d.lineas);
  const emitir = () => ejecutar(() => api.post(`/facturas/${id}/confirmar`),
    (r) => (r.estado === 'PENDIENTE_APROBACION' ? 'Factura retenida: necesita la aprobación de otro administrador' : `Factura ${r.numero} emitida y enviada`))
    .then((r) => r && nav(`/facturas/${id}`));

  return (
    <>
      <Cabecera migas={[['Facturas', '/facturas'], ['Nueva factura puntual', `/facturas/${id}/editar`]]} titulo="Vista previa"
        subtitulo="Comprueba el documento antes de emitirlo. El número se asigna al emitir." />
      <div className="rejilla-2">
        <div className="visor">
          <div className="visor-cab"><span>borrador_{d.cliente.nombre.toLowerCase().replaceAll(' ', '-')}.pdf</span><span>1 / 1 · 100 %</span></div>
          <HojaFactura d={d} cli={cli.datos} />
        </div>
        <div className="tarjeta">
          <TarjetaCab icono="correo" titulo="Envío por correo" />
          <span className="tenue" style={{ fontSize: 13 }}>Destinatarios (contactos activos del cliente)</span>
          {d.destinatarios.length === 0 && <Caja tipo="mal">El cliente no tiene contactos activos: la factura se emitirá pero quedará como «no notificada».</Caja>}
          {d.destinatarios.map((k) => (
            <label key={k.id} className="check" style={{ marginTop: 8 }}>
              <input type="checkbox" checked readOnly />
              <span>{etiqueta(k.funcion) === k.funcion ? k.funcion.charAt(0) + k.funcion.slice(1).toLowerCase() : etiqueta(k.funcion)}<br /><small className="tenue">{k.email}</small></span>
            </label>
          ))}
          <Campo etiqueta="Asunto"><input value={`Factura de TurbineH · ${d.cliente.nombre}`} readOnly /></Campo>
          <p className="tenue" style={{ fontSize: 12.5, marginTop: -6, marginBottom: 12 }}>El cuerpo del correo sale de la plantilla configurada, con el PDF adjunto.</p>
          {retencion && <Caja tipo="aviso" titulo="Necesita aprobación">{retencion} Quedará retenida y no se enviará hasta que la apruebe otro administrador.</Caja>}
          {d.estado !== 'BORRADOR' && <Caja tipo="info">Esta factura ya no es un borrador ({etiqueta(d.estado)}).</Caja>}
          <button className="boton ancho" disabled={ocupado || d.estado !== 'BORRADOR'} onClick={emitir}>{retencion ? 'Enviar a aprobación' : 'Emitir y enviar factura'}</button>
          <Link to={`/facturas/${id}/editar`} className="boton contorno ancho" style={{ marginTop: 8 }}>Volver a editar</Link>
        </div>
      </div>
    </>
  );
}

/** Pantalla 21 · Detalle de factura: acciones arriba, conceptos y cobros a la izquierda, envíos y recordatorios a la derecha. */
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
  const recordatorios = d.envios.filter((e) => e.tipo === 'RECORDATORIO');
  const vencida = d.estado === 'VENCIDA';

  const pagarConTarjeta = (importe, repetir = false) => {
    const aviso = repetir ? ultimoPago : { idPago: 'pi_' + Math.random().toString(36).slice(2, 12), importe, moneda: 'EUR', referenciaFactura: d.numero };
    setUltimoPago(aviso);
    return hacer(() => api.post('/externos/pasarela/webhook', aviso), (r) => r.mensaje);
  };

  const sub = [d.cliente.nombre, d.fechaEmision && `Emitida el ${fecha(d.fechaEmision)}`,
    d.fechaVencimiento && (vencida ? `Venció el ${fecha(d.fechaVencimiento)}` : `Vence el ${fecha(d.fechaVencimiento)}`),
    d.tipo === 'RECURRENTE' ? `Recurrente · ${d.periodoServicio}` : etiqueta(d.tipo)].filter(Boolean).join(' · ');

  return (
    <>
      <Cabecera migas={[['Facturas', '/facturas']]} titulo={`${d.original ? 'Rectificativa' : 'Factura'} ${d.numero || '(borrador)'}`}
        insignia={<><Estado valor={d.estado} />{d.incobrable && <Estado valor="RECHAZADA" texto="Incobrable" />}{d.migrada && <Estado valor="CERRADO" texto="Migrada" />}</>}
        subtitulo={sub} />
      <div className="barra-acciones">
        {d.estado === 'BORRADOR' && <>
          <Link className="boton" to={`/facturas/${id}/vista-previa`}><Icono n="ojo" t={15} /> Vista previa y emitir</Link>
          <Link className="boton sec" to={`/facturas/${id}/editar`}><Icono n="editar" t={15} /> Editar</Link>
          <button className="boton peligro-contorno" disabled={ocupado} onClick={() => setModal('eliminar')}><Icono n="papelera" t={15} /> Eliminar borrador</button>
        </>}
        {d.estado === 'APROBADA' && <button className="boton" disabled={ocupado} onClick={() => hacer(() => api.post(`/facturas/${id}/confirmar`), (r) => `Factura ${r.numero} emitida y enviada`)}>Emitir factura aprobada</button>}
        {d.pdfDisponible && <a className="boton sec" href={`/api/facturas/${id}/pdf`} target="_blank" rel="noreferrer"><Icono n="descargar" t={15} /> Descargar PDF</a>}
        {d.numero && d.estado !== 'ANULADA' && <button className="boton sec" disabled={ocupado} onClick={() => hacer(() => api.post(`/facturas/${id}/reenviar`), 'Factura reenviada')}><Icono n="enviar" t={15} /> Reenviar factura</button>}
        {cobrable && !d.incobrable && (d.pausa
          ? <button className="boton sec" disabled={ocupado} onClick={() => hacer(() => api.del(`/facturas/${id}/pausa`), 'Recordatorios reanudados')}><Icono n="play" t={15} /> Reanudar recordatorios</button>
          : <button className="boton sec" disabled={ocupado} onClick={() => setModal('pausa')}><Icono n="pausa" t={15} /> Pausar recordatorios</button>)}
        {cobrable && <button className="boton sec" disabled={ocupado} onClick={() => setModal('pago')}><Icono n="tarjeta" t={15} /> Pago con tarjeta (simulado)</button>}
        {admin && d.numero && !d.original && d.estado !== 'ANULADA' && <Link className="boton sec" to={`/facturas/${id}/rectificar`}>Rectificar</Link>}
        {admin && vencida && cobrable && !d.incobrable && <button className="boton peligro-contorno" onClick={() => setModal('incobrable')}>Declarar incobrable</button>}
      </div>

      {d.estado === 'PENDIENTE_APROBACION' && <Caja tipo="aviso" titulo="Retenida para aprobación">{d.solicitudes[0]?.motivo}. La debe aprobar un administrador distinto de quien la creó.</Caja>}
      {d.estado === 'APROBADA' && <Caja tipo="info">Aprobada por {d.solicitudes[0]?.resueltaPor?.nombre}. Ya se puede emitir.</Caja>}
      {d.estado === 'NO_NOTIFICADA' && <Caja tipo="mal" titulo="El envío falló (CU-26)">Revisa los contactos del cliente y reenvía la factura.</Caja>}
      {d.incobrable && <Caja tipo="mal" titulo="Declarada incobrable">No genera recordatorios ni cuenta como deuda del cliente. El documento original se conserva íntegro.</Caja>}
      {d.original && <Caja tipo="info">Rectifica a la factura <Link to={`/facturas/${d.original.id}`}>{d.original.numero}</Link>{d.anulaTotalmente ? ' (anulación total)' : ''}. Motivo: {d.motivoRectificacion}</Caja>}
      {d.rectificativas.length > 0 && <Caja tipo="info">Rectificada por: {d.rectificativas.map((r) => <Link key={r.id} to={`/facturas/${r.id}`} style={{ marginRight: 8 }}>{r.numero || '(borrador)'}</Link>)}</Caja>}

      <div className="rejilla-2">
        <div>
          <div className="tarjeta">
            <TarjetaCab icono="facturas" titulo="Conceptos" />
            <table>
              <thead><tr><th>Concepto</th><th className="num">Cant.</th><th className="num">Precio</th><th className="num">Dto.</th><th className="num">IVA</th><th className="num">Importe</th></tr></thead>
              <tbody>{d.lineas.map((l) => (
                <tr key={l.id}><td>{l.descripcion}</td><td className="num">{Number(l.cantidad)}</td><td className="num">{eur(l.precioUnitario)}</td><td className="num">{Number(l.descuento)} %</td><td className="num">{Number(l.impuesto)} %</td><td className="num">{eur(l.base)}</td></tr>
              ))}</tbody>
            </table>
            <div className="rejilla-mitad" style={{ marginTop: 18 }}>
              <div>
                <h4 style={{ fontSize: 14, marginBottom: 8 }}>Historial de estados</h4>
                <ul className="linea-tiempo">
                  {d.historial.map((h) => (
                    <li key={h.id}>{fecha(h.fecha)} · <b>{h.accion.replaceAll('_', ' ').toLowerCase()}</b> <span className="tenue">· {h.usuario?.nombre || 'Sistema'}</span></li>
                  ))}
                  {d.solicitudes.map((s) => (
                    <li key={'s' + s.id}>Aprobación <b>{etiqueta(s.estado).toLowerCase()}</b> {s.resueltaPor && <span className="tenue">· {s.resueltaPor.nombre}{s.motivoDecision && ` (${s.motivoDecision})`}</span>}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="resumen-linea"><span>Base imponible</span><span>{eur(d.subtotal)}</span></div>
                <div className="resumen-linea"><span>Impuestos</span><span>{eur(d.impuestos)}</span></div>
                <div className="resumen-linea fuerte"><span>Total</span><span>{eur(d.total)}</span></div>
                {d.numero && !d.original && <>
                  <div className="resumen-linea" style={{ marginTop: 8 }}><span>Cobrado</span><span className="verde">−{eur(d.aplicado)}</span></div>
                  <div className="resumen-linea fuerte"><span>Pendiente</span><span className={d.pendiente > 0 ? 'rojo' : 'verde'}>{eur(d.pendiente)}</span></div>
                </>}
              </div>
            </div>
          </div>

          {(d.conciliaciones.length > 0 || cobrable) && (
            <div className="tarjeta">
              <TarjetaCab icono="cobros" titulo="Cobros aplicados" sub="Conciliación: un cobro puede repartirse entre varias facturas" />
              {d.conciliaciones.length === 0 && <Vacio>Aún no se ha cobrado nada.</Vacio>}
              {d.conciliaciones.map((k) => (
                <div className="item" key={k.id} style={{ opacity: k.estado === 'REVERTIDA' ? 0.55 : 1 }}>
                  <div className="circulo"><Icono n="cobros" t={18} /></div>
                  <div className="cuerpo">
                    <div>{k.origen === 'PASARELA' ? 'Pago con tarjeta' : k.origen === 'REVOLUT' ? 'Revolut' : 'Transferencia bancaria'} · {fecha(k.fecha)}</div>
                    <small>Ref. {k.cobroReferencia}{k.estado === 'REVERTIDA' && ` · revertida por ${k.revertidaPor?.nombre}: ${k.motivoReversion}`}</small>
                  </div>
                  <b className={k.estado === 'REVERTIDA' ? 'tenue' : 'verde'}>{eur(k.importeAplicado)}</b>
                  {admin && k.estado === 'VIGENTE' && <button className="boton contorno peq" onClick={() => setModal({ revertir: k })}>Revertir</button>}
                </div>
              ))}
              {ultimoPago && <p style={{ marginTop: 12 }}><button className="boton contorno peq" onClick={() => pagarConTarjeta(null, true)}><Icono n="repetir" t={14} /> Repetir el último aviso de la pasarela</button> <span className="tenue">comprueba que el cobro no se duplica (idempotencia)</span></p>}
            </div>
          )}
        </div>

        <div>
          <div className="tarjeta">
            <TarjetaCab icono="correo" titulo="Registro de envíos" />
            {d.envios.length === 0 && <Vacio>Sin envíos.</Vacio>}
            {d.envios.map((e, i) => (
              <details key={e.id} className="item" style={{ display: 'block' }}>
                <summary style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center' }}>
                  <span>{e.tipo === 'FACTURA' ? 'Factura enviada' : `Recordatorio ${recordatorios.length - recordatorios.indexOf(e)}`}
                    <small className="tenue" style={{ display: 'block' }}>{fechaHora(e.fecha)} · {e.destinatarios}</small></span>
                  <Estado valor={e.resultado} />
                </summary>
                <pre className="correo">{e.contenido}</pre>
              </details>
            ))}
          </div>
          {d.numero && !d.original && (
            <div className="tarjeta">
              <TarjetaCab icono="campana" titulo="Recordatorios de cobro" />
              {d.incobrable ? <p className="rojo">Detenidos: factura incobrable.</p>
                : !cobrable ? <p className="verde">No hacen falta: la factura está cobrada.</p>
                : d.pausa ? <>
                    <p><span className="naranja">Pausados</span>{d.pausa.fechaRevision && ` · revisión el ${fecha(d.pausa.fechaRevision)}`}</p>
                    <p className="tenue" style={{ marginTop: 4 }}>{d.pausa.motivo}</p>
                    {d.pausa.incidenciaId && <Link to={`/incidencias/${d.pausa.incidenciaId}`} className="enlace-flecha" style={{ display: 'inline-block', marginTop: 8 }}>Ver incidencia #{d.pausa.incidenciaId} →</Link>}
                  </>
                : <p><span className="verde">Activos</span> · {vencida ? 'se envían según la cadencia configurada' : 'empezarán si la factura vence sin pagarse'}</p>}
              <p className="tenue" style={{ marginTop: 8, fontSize: 13 }}>{recordatorios.length} recordatorios enviados hasta ahora.</p>
            </div>
          )}
          <div className="tarjeta">
            <h2>Datos del documento</h2>
            <dl className="datos" style={{ gridTemplateColumns: '120px 1fr' }}>
              <dt>Serie</dt><dd>{d.serie || '—'}</dd>
              <dt>Moneda</dt><dd>{d.moneda}</dd>
              {d.creadaPor && <><dt>Creada por</dt><dd>{d.creadaPor.nombre}</dd></>}
              {d.datosFiscalesEmitidos && <><dt>Facturado a</dt><dd>{d.datosFiscalesEmitidos.razonSocial}<br /><span className="tenue">{d.datosFiscalesEmitidos.identificadorFiscal} · {d.datosFiscalesEmitidos.domicilio}</span></dd></>}
              {d.huellaPdf && <><dt>Huella PDF</dt><dd><code style={{ fontSize: 11, wordBreak: 'break-all' }}>{d.huellaPdf}</code></dd></>}
            </dl>
          </div>
        </div>
      </div>

      {modal === 'pago' && <ModalPago pendiente={d.pendiente} onCerrar={() => setModal(null)} onPagar={(imp) => pagarConTarjeta(imp).then(() => setModal(null))} />}
      {modal === 'pausa' && <ModalPausa ocupado={ocupado} onCerrar={() => setModal(null)} onPausar={(p) => hacer(() => api.post(`/facturas/${id}/pausa`, p), 'Recordatorios pausados').then(() => setModal(null))} />}
      {modal === 'eliminar' && <Confirmar titulo="Eliminar borrador" sub="El borrador no tiene número: se borra sin dejar hueco en la serie" textoBoton="Eliminar" ocupado={ocupado}
        onCerrar={() => setModal(null)} onConfirmar={() => ejecutar(() => api.del(`/facturas/${id}`), 'Borrador eliminado').then((r) => r && nav('/facturas'))} />}
      {modal?.revertir && <Confirmar titulo="Revertir conciliación" sub={`${modal.revertir.cobroReferencia} · ${eur(modal.revertir.importeAplicado)}`} icono="repetir" tono="aviso"
        motivo="Motivo obligatorio" textoBoton="Confirmar reversión" ocupado={ocupado} onCerrar={() => setModal(null)}
        onConfirmar={(m) => hacer(() => api.post(`/conciliaciones/${modal.revertir.id}/revertir`, { motivo: m }), 'Conciliación revertida (queda en el histórico)').then(() => setModal(null))}>
        <p className="naranja" style={{ marginBottom: 12 }}>El importe volverá al saldo sin aplicar del cobro. La conciliación no se borra: queda en el histórico.</p>
      </Confirmar>}
      {modal === 'incobrable' && <Confirmar titulo="Declarar factura incobrable" sub="Solo para facturas vencidas en las que ya se han agotado las gestiones de cobro (CU-23)" icono="error"
        motivo="Justificación" textoBoton="Confirmar declaración de incobrable" ocupado={ocupado} onCerrar={() => setModal(null)}
        onConfirmar={(m) => hacer(() => api.post(`/facturas/${id}/incobrable`, { motivo: m }), 'Factura declarada incobrable').then(() => setModal(null))}>
        <div className="tarjeta compacta" style={{ background: 'var(--superficie-2)' }}>
          <b>{d.numero} · {d.cliente.nombre}</b>
          <div className="fila" style={{ marginTop: 8, fontSize: 13 }}>
            <div><span className="tenue">Pendiente</span><br /><b className="rojo">{eur(d.pendiente)}</b></div>
            <div><span className="tenue">Vencida desde</span><br /><b>{fecha(d.fechaVencimiento)}</b></div>
            <div><span className="tenue">Antigüedad</span><br /><b>{diasDesde(d.fechaVencimiento)} días</b></div>
          </div>
        </div>
        <p style={{ fontSize: 13, marginBottom: 12 }}><b>Gestiones hechas:</b> {recordatorios.length} recordatorios{d.pausa ? ' · recordatorios en pausa' : ''}.</p>
        <Caja tipo="mal" titulo="Qué va a pasar">La factura se marcará como incobrable y dejará de recibir recordatorios y de contar como deuda del cliente. El PDF no se modifica y la decisión queda en la auditoría.</Caja>
      </Confirmar>}
    </>
  );
}

function ModalPago({ pendiente, onCerrar, onPagar }) {
  const [importe, setImporte] = useState(pendiente);
  return (
    <Modal titulo="Pago con tarjeta (pasarela simulada)" icono="tarjeta" onCerrar={onCerrar}>
      <Caja tipo="info">Simula el aviso (webhook) que mandaría Stripe cuando el cliente paga. Prueba un importe menor para ver el <b>pago parcial</b>.</Caja>
      <Campo etiqueta="Importe pagado (€)"><input type="number" step="0.01" value={importe} onChange={(e) => setImporte(e.target.value)} autoFocus /></Campo>
      <div className="modal-pie"><button className="boton contorno" onClick={onCerrar}>Cancelar</button><button className="boton" onClick={() => onPagar(Number(importe))}>Pagar {eur(Number(importe) || 0)}</button></div>
    </Modal>
  );
}

function ModalPausa({ onCerrar, onPausar, ocupado }) {
  const [motivo, setMotivo] = useState('');
  const [revision, setRevision] = useState('');
  return (
    <Modal titulo="Pausar recordatorios" sub="CU-33 · por ejemplo, mientras se resuelve una incidencia" icono="pausa" onCerrar={onCerrar}>
      <Campo etiqueta={<>Motivo <span className="req">*</span></>}><input value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="p. ej. el cliente dice que no recibió la factura" autoFocus /></Campo>
      <Campo etiqueta="Revisar la pausa el"><input type="date" min={hoyISO()} value={revision} onChange={(e) => setRevision(e.target.value)} /></Campo>
      <div className="modal-pie"><button className="boton contorno" onClick={onCerrar}>Cancelar</button><button className="boton" disabled={!motivo || ocupado} onClick={() => onPausar({ motivo, fechaRevision: revision || null })}>Pausar</button></div>
    </Modal>
  );
}

/** Pantalla 25 · Rectificar o anular: la original no se modifica; la rectificativa recoge la diferencia. */
export function Rectificar() {
  const { id } = useParams();
  const nav = useNavigate();
  const f = useCarga(() => api.get(`/facturas/${id}`), [id]);
  const cat = useCarga(() => api.get('/catalogos'), []);
  const [anula, setAnula] = useState(false);
  const [cambios, setCambios] = useState({});
  const [extra, setExtra] = useState([]);
  const [motivo, setMotivo] = useState('');
  const [ejecutar, ocupado] = useAccion();
  if (!f.datos) return <Cargando {...f} />;
  const d = f.datos;

  // Líneas corregidas = original con la cantidad / precio nuevos; las extra son líneas libres (en negativo para abonar)
  const corregidas = d.lineas.map((l) => ({ ...l, cantidad: cambios[l.id]?.cantidad ?? l.cantidad, precioUnitario: cambios[l.id]?.precio ?? l.precioUnitario }));
  const orig = calcular(d.lineas);
  const nueva = anula ? { base: 0, imp: 0, total: 0 } : calcular([...corregidas, ...extra]);
  const dif = r2(nueva.total - orig.total);
  const diferencias = anula ? [] : [
    ...d.lineas.map((l, i) => {
      const c = corregidas[i];
      const delta = r2(c.cantidad * c.precioUnitario * (1 - l.descuento / 100) - l.cantidad * l.precioUnitario * (1 - l.descuento / 100));
      return delta === 0 ? null : { descripcion: `Corrección: ${l.descripcion} (${Number(l.cantidad)} → ${Number(c.cantidad)} × ${eur(c.precioUnitario)})`, cantidad: 1, precioUnitario: delta, descuento: 0, impuesto: Number(l.impuesto), conceptoId: null };
    }).filter(Boolean),
    ...extra.filter((l) => l.descripcion && Number(l.precioUnitario)).map((l) => ({ ...l, cantidad: Number(l.cantidad), precioUnitario: Number(l.precioUnitario), descuento: 0, impuesto: Number(l.impuesto), conceptoId: null })),
  ];
  const umbral = cat.datos?.umbralRectificacion;
  const necesita = umbral !== undefined && Math.abs(anula ? orig.total : dif) >= umbral;
  const valido = motivo.trim() && (anula || diferencias.length > 0);
  const emitir = () => ejecutar(() => api.post(`/facturas/${id}/rectificar`, { motivo, anulaTotalmente: anula, lineas: anula ? null : diferencias }),
    (r) => (r.estado === 'PENDIENTE_APROBACION' ? 'Rectificativa retenida para aprobación' : `Rectificativa ${r.numero} emitida`))
    .then((r) => r && nav(`/facturas/${r.id}`));

  return (
    <>
      <Cabecera migas={[['Facturas', '/facturas'], [d.numero, `/facturas/${id}`]]} titulo={`Rectificar factura ${d.numero}`}
        subtitulo="La original no se modifica: se emite una factura rectificativa que la corrige" />
      <div className="rejilla-2">
        <div>
          <div className="tarjeta">
            <TarjetaCab icono="candado" titulo={<>Factura original <span className="tenue" style={{ fontSize: 13 }}>· bloqueada, solo lectura</span></>} />
            <div className="fila">
              <div><span className="tenue">Cliente</span><br />{d.cliente.nombre}</div>
              <div><span className="tenue">Fecha</span><br />{fecha(d.fechaEmision)}</div>
              <div><span className="tenue">Total</span><br />{eur(d.total)}</div>
              <div><Estado valor={d.estado} /></div>
            </div>
          </div>
          <h3 style={{ fontSize: 15, fontWeight: 500, margin: '4px 0 10px' }}>Tipo de rectificación</h3>
          <div className="fila" style={{ marginBottom: 18 }}>
            <label className={`opcion ${anula ? 'activa' : ''}`}><input type="radio" checked={anula} onChange={() => setAnula(true)} />
              <span>Anulación total<small>Anula la factura completa. La rectificativa será de −{eur(d.total)}.</small></span></label>
            <label className={`opcion ${!anula ? 'activa' : ''}`}><input type="radio" checked={!anula} onChange={() => setAnula(false)} />
              <span>Corrección parcial<small>Corrige solo las líneas que estaban mal.</small></span></label>
          </div>
          {!anula && (
            <div className="tarjeta">
              <TarjetaCab icono="facturas" titulo="Líneas a corregir" />
              <table>
                <thead><tr><th>Concepto</th><th className="num">Original</th><th style={{ width: 95 }}>Nueva cant.</th><th style={{ width: 120 }}>Precio</th><th className="num">Diferencia</th></tr></thead>
                <tbody>
                  {d.lineas.map((l, i) => {
                    const c = corregidas[i];
                    const delta = r2(c.cantidad * c.precioUnitario * (1 - l.descuento / 100) - l.cantidad * l.precioUnitario * (1 - l.descuento / 100));
                    return (
                      <tr key={l.id}>
                        <td>{l.descripcion}</td>
                        <td className="num tenue">{Number(l.cantidad)} × {eur(l.precioUnitario)}</td>
                        <td><input type="number" min="0" step="0.01" value={c.cantidad} onChange={(e) => setCambios({ ...cambios, [l.id]: { ...cambios[l.id], cantidad: e.target.value === '' ? 0 : Number(e.target.value) } })} /></td>
                        <td><input type="number" step="0.01" value={c.precioUnitario} onChange={(e) => setCambios({ ...cambios, [l.id]: { ...cambios[l.id], precio: e.target.value === '' ? 0 : Number(e.target.value) } })} /></td>
                        <td className={`num ${delta < 0 ? 'rojo' : delta > 0 ? 'verde' : 'tenue'}`}>{eur(delta)}</td>
                      </tr>
                    );
                  })}
                  {extra.map((l, i) => (
                    <tr key={'x' + i}>
                      <td><input placeholder="Descripción de la corrección" value={l.descripcion} onChange={(e) => setExtra(extra.map((x, j) => (j === i ? { ...x, descripcion: e.target.value } : x)))} /></td>
                      <td className="num tenue">línea nueva</td>
                      <td><input type="number" value={l.cantidad} onChange={(e) => setExtra(extra.map((x, j) => (j === i ? { ...x, cantidad: e.target.value } : x)))} /></td>
                      <td><input type="number" step="0.01" placeholder="−50" value={l.precioUnitario} onChange={(e) => setExtra(extra.map((x, j) => (j === i ? { ...x, precioUnitario: e.target.value } : x)))} /></td>
                      <td className="num">{eur(r2((Number(l.cantidad) || 0) * (Number(l.precioUnitario) || 0)))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <button className="boton fantasma" style={{ marginTop: 10 }} onClick={() => setExtra([...extra, { descripcion: '', cantidad: 1, precioUnitario: '', impuesto: 21 }])}><Icono n="mas" t={15} /> Añadir línea a corregir</button>
            </div>
          )}
        </div>
        <div className="tarjeta pegajosa">
          <TarjetaCab icono="grafico" titulo="Comparativa de importes" />
          <table>
            <thead><tr><th></th><th className="num">Original</th><th className="num">Rectificada</th></tr></thead>
            <tbody>
              <tr><td>Base</td><td className="num">{eur(orig.base)}</td><td className="num">{eur(nueva.base)}</td></tr>
              <tr><td>IVA</td><td className="num">{eur(orig.imp)}</td><td className="num">{eur(nueva.imp)}</td></tr>
              <tr><td><b>Total</b></td><td className="num"><b>{eur(orig.total)}</b></td><td className="num"><b>{eur(nueva.total)}</b></td></tr>
            </tbody>
          </table>
          <div className="resumen-linea total"><span>Diferencia</span><span className={dif < 0 ? 'rojo' : dif > 0 ? 'verde' : ''}>{eur(anula ? -orig.total : dif)}</span></div>
          <Campo etiqueta={<>Motivo <span className="req">*</span></>}><textarea value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="p. ej. se facturaron 8 licencias y el cliente solo tenía 5 activas" /></Campo>
          <p className="tenue" style={{ fontSize: 13, marginBottom: 14 }}>
            Rectificativa de la serie R con fecha de hoy. {necesita
              ? <span className="naranja">Supera el umbral de rectificación ({eur(umbral)}): quedará pendiente de aprobación.</span>
              : 'No necesita aprobación: la diferencia no llega al umbral de rectificación.'}
          </p>
          <button className="boton ancho" disabled={!valido || ocupado} onClick={emitir}>{necesita ? 'Enviar a aprobación' : 'Emitir rectificativa'}</button>
          <Link to={`/facturas/${id}`} className="boton contorno ancho" style={{ marginTop: 8 }}>Cancelar</Link>
        </div>
      </div>
    </>
  );
}
