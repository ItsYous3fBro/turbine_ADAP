import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, eur, fecha, hoyISO } from '../api';
import { useCarga, useAccion, Estado, Modal, Cargando, Campo, Vacio, Cabecera, TarjetaCab, Caja, Icono, etiqueta } from '../componentes';

const ORIGENES = { PASARELA: 'Stripe', TRANSFERENCIA: 'Banco', REVOLUT: 'Revolut' };
const r2 = (x) => Math.round(x * 100) / 100;

/** Pantallas 28 y 29 · CU-28 a CU-30: ingresos recibidos y cola de revisión con reparto entre facturas. */
export default function Cobros() {
  const cobros = useCarga(() => api.get('/cobros'), []);
  const facturas = useCarga(() => api.get('/facturas'), []);
  const [ejecutar, ocupado] = useAccion();
  const [nuevo, setNuevo] = useState(false);
  const [f, setF] = useState({ origen: '', estado: '', q: '' });
  const [sel, setSel] = useState(null);
  const lista = cobros.datos || [];
  const cola = lista.filter((c) => c.disponible > 0);
  const elegido = cola.find((c) => c.id === sel) || cola[0];
  const visibles = lista.filter((c) => (!f.origen || c.origen === f.origen) && (!f.estado || c.estado === f.estado)
    && (c.referencia + ' ' + (c.motivoDiscrepancia || '') + ' ' + c.conciliaciones.map((k) => k.facturaNumero).join(' ')).toLowerCase().includes(f.q.toLowerCase()));
  const recargar = () => { cobros.recargar(); facturas.recargar(); };

  return (
    <>
      <Cabecera migas={[['Inicio', '/']]} titulo="Cobros y conciliación" subtitulo="Consulta los ingresos y distribuye los pagos entre las facturas abiertas">
        <button className="boton" onClick={() => setNuevo(true)}><Icono n="mas" t={16} /> Registrar transferencia</button>
      </Cabecera>

      <div className="rejilla-mitad" style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(0,1.15fr)' }}>
        <div className="tarjeta">
          <TarjetaCab titulo="Pendientes de cuadrar" sub={cola.length === 1 ? '1 cobro requiere revisión' : `${cola.length} cobros requieren revisión`} />
          {cola.length === 0 && <Vacio>La cola está vacía: todos los cobros están aplicados.</Vacio>}
          {cola.map((c) => (
            <button key={c.id} className={`tarjeta compacta ${elegido?.id === c.id ? 'resaltada' : ''}`} onClick={() => setSel(c.id)}
              style={{ width: '100%', textAlign: 'left', cursor: 'pointer', color: 'inherit', font: 'inherit', marginBottom: 10, background: 'var(--superficie-2)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <b>{ORIGENES[c.origen] || c.origen} · {eur(c.importe)}</b><Estado valor={c.estado} />
              </div>
              <div className="naranja" style={{ fontSize: 13, marginTop: 4 }}>{c.motivoDiscrepancia || 'Importe sin aplicar'} · quedan {eur(c.disponible)}</div>
              <div className="tenue" style={{ fontSize: 12.5 }}>Ref. {c.referencia} · {fecha(c.fecha)}</div>
            </button>
          ))}
        </div>
        {elegido ? <Reparto key={elegido.id} cobro={elegido} facturas={facturas.datos || []} ejecutar={ejecutar} ocupado={ocupado} onHecho={recargar} />
          : <div className="tarjeta"><Vacio>Elige un cobro de la cola para conciliarlo.</Vacio></div>}
      </div>

      <div className="tarjeta">
        <TarjetaCab icono="cobros" titulo="Ingresos recibidos" sub="Stripe · transferencia bancaria · Revolut" />
        <div className="filtros">
          <label className="filtro">Origen<select value={f.origen} onChange={(e) => setF({ ...f, origen: e.target.value })}>
            <option value="">Todos los orígenes</option>{Object.entries(ORIGENES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select></label>
          <label className="filtro">Estado<select value={f.estado} onChange={(e) => setF({ ...f, estado: e.target.value })}>
            <option value="">Todos los estados</option>{['VINCULADO', 'EN_REVISION', 'NO_IDENTIFICADO'].map((e) => <option key={e} value={e}>{etiqueta(e)}</option>)}
          </select></label>
          <label className="filtro buscar">Buscar<span style={{ position: 'relative' }}><Icono n="buscar" t={16} /><input placeholder="Referencia o factura" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} /></span></label>
        </div>
        <Cargando {...cobros} />
        <div className="tabla-caja">
          <table>
            <thead><tr><th>Fecha · origen</th><th>Referencia</th><th className="num">Importe total</th><th className="num">Sin aplicar</th><th>Estado</th><th>Aplicado a</th></tr></thead>
            <tbody>
              {visibles.map((c) => (
                <tr key={c.id}>
                  <td>{fecha(c.fecha)} · {ORIGENES[c.origen] || c.origen}</td>
                  <td>{c.referencia}{c.motivoDiscrepancia && <span className="sub">{c.motivoDiscrepancia}</span>}</td>
                  <td className="num">{eur(c.importe)}</td>
                  <td className={`num ${c.disponible > 0 ? 'naranja' : 'tenue'}`}>{eur(c.disponible)}</td>
                  <td><Estado valor={c.estado} /></td>
                  <td>{c.conciliaciones.map((k) => (
                    <div key={k.id} style={{ opacity: k.estado === 'REVERTIDA' ? 0.5 : 1, fontSize: 13 }}>
                      <Link to={`/facturas/${k.facturaId}`}>{k.facturaNumero}</Link> {eur(k.importeAplicado)} {k.estado === 'REVERTIDA' && <span className="tenue">(revertida)</span>}
                    </div>
                  ))}</td>
                </tr>
              ))}
              {cobros.datos && visibles.length === 0 && <tr><td colSpan={6}><Vacio>Ningún cobro cumple los filtros.</Vacio></td></tr>}
            </tbody>
          </table>
        </div>
        <p className="tenue" style={{ fontSize: 13, marginTop: 10 }}>Para revertir una conciliación, ábrela desde la factura: el importe vuelve al saldo sin aplicar y la conciliación queda en el histórico.</p>
      </div>

      {nuevo && <ModalNuevo ocupado={ocupado} onCerrar={() => setNuevo(false)} onGuardar={(d) =>
        ejecutar(() => api.post('/cobros', d), (r) => r.mensaje).then((r) => { if (r) { setNuevo(false); recargar(); } })} />}
    </>
  );
}

/** Pantalla 29 · Conciliar un cobro repartiéndolo entre una o varias facturas abiertas. */
function Reparto({ cobro, facturas, ejecutar, ocupado, onHecho }) {
  const abiertas = useMemo(() => facturas.filter((x) => x.pendiente > 0 && !x.incobrable), [facturas]);
  const [q, setQ] = useState('');
  const [filas, setFilas] = useState([]);
  const encontradas = abiertas.filter((x) => !filas.some((r) => r.id === x.id)
    && (x.numero + ' ' + x.cliente.nombre).toLowerCase().includes(q.toLowerCase())).slice(0, 6);
  const total = r2(filas.reduce((s, r) => s + (Number(r.importe) || 0), 0));
  const dif = r2(cobro.disponible - total);
  const anadir = (x) => { setFilas([...filas, { ...x, importe: Math.min(x.pendiente, Math.max(0, dif)) }]); setQ(''); };
  const excede = filas.some((r) => Number(r.importe) > r.pendiente) || dif < 0;
  const confirmar = () => ejecutar(async () => {
    for (const r of filas.filter((x) => Number(x.importe) > 0)) await api.post(`/cobros/${cobro.id}/conciliar`, { facturaId: r.id, importe: Number(r.importe) });
  }, `Conciliación confirmada: ${eur(total)} aplicados a ${filas.length} factura${filas.length === 1 ? '' : 's'}`).then((ok) => { if (ok) { setFilas([]); onHecho(); } });

  return (
    <div className="tarjeta">
      <TarjetaCab titulo={`Conciliar cobro de ${eur(cobro.importe)}`} sub={`Ref. ${cobro.referencia} · quedan ${eur(cobro.disponible)} sin aplicar`} />
      <Campo etiqueta="Buscar factura abierta">
        <span className="buscar" style={{ position: 'relative', display: 'block' }}>
          <Icono n="buscar" t={16} style={{ position: 'absolute', left: 11, top: 12, color: 'var(--tenue)' }} />
          <input style={{ paddingLeft: 36 }} placeholder="Número o cliente…" value={q} onChange={(e) => setQ(e.target.value)} />
        </span>
      </Campo>
      {q && (
        <div className="tabla-caja" style={{ marginTop: -6, marginBottom: 14 }}>
          {encontradas.length === 0 && <p className="tenue" style={{ padding: 10 }}>Sin coincidencias.</p>}
          {encontradas.map((x) => (
            <div key={x.id} className="item" style={{ padding: '8px 12px', cursor: 'pointer' }} onClick={() => anadir(x)}>
              <div className="cuerpo">{x.numero} · {x.cliente.nombre}<small>Pendiente {eur(x.pendiente)}</small></div>
              <Icono n="mas" t={16} />
            </div>
          ))}
        </div>
      )}
      {filas.length === 0 && <p className="tenue" style={{ marginBottom: 14 }}>Añade una o varias facturas y reparte el importe.</p>}
      {filas.map((r, i) => (
        <div key={r.id} style={{ marginBottom: 10 }}>
          <div className="tenue" style={{ fontSize: 13, display: 'flex', justifyContent: 'space-between' }}>
            <span>{r.numero} · {r.cliente.nombre} · pendiente {eur(r.pendiente)}</span>
            <button className="boton fantasma peq" onClick={() => setFilas(filas.filter((_, j) => j !== i))} aria-label="Quitar"><Icono n="cerrar" t={13} /></button>
          </div>
          <input type="number" step="0.01" value={r.importe} onChange={(e) => setFilas(filas.map((x, j) => (j === i ? { ...x, importe: e.target.value } : x)))} />
        </div>
      ))}
      <p className={excede ? 'rojo' : dif === 0 ? 'verde' : 'naranja'} style={{ margin: '6px 0 16px' }}>
        Total aplicado: {eur(total)} · Diferencia: {eur(dif)} {excede ? '(supera lo disponible o lo pendiente)' : dif > 0 && filas.length ? '(el resto queda sin aplicar)' : ''}
      </p>
      <button className="boton ancho" disabled={ocupado || !filas.length || total <= 0 || excede} onClick={confirmar}>Confirmar conciliación</button>
    </div>
  );
}

function ModalNuevo({ onCerrar, onGuardar, ocupado }) {
  const [d, setD] = useState({ importe: '', fecha: hoyISO(), origen: 'TRANSFERENCIA', referencia: '', concepto: '' });
  const c = (k) => (e) => setD({ ...d, [k]: e.target.value });
  return (
    <Modal titulo="Registrar cobro bancario" sub="Movimiento del extracto del banco o de Revolut" icono="cobros" onCerrar={onCerrar}>
      <Caja tipo="info">Si el concepto contiene el número de factura (p. ej. F2026-0004) el cobro se vincula solo. Si el importe es menor que lo pendiente, se aplica como <b>pago parcial</b>; si no se identifica, va a la cola de revisión.</Caja>
      <div className="fila">
        <Campo etiqueta="Importe (€)"><input type="number" step="0.01" value={d.importe} onChange={c('importe')} autoFocus /></Campo>
        <Campo etiqueta="Fecha"><input type="date" value={d.fecha} onChange={c('fecha')} /></Campo>
      </div>
      <div className="fila">
        <Campo etiqueta="Origen"><select value={d.origen} onChange={c('origen')}><option value="TRANSFERENCIA">Transferencia</option><option value="REVOLUT">Revolut</option></select></Campo>
        <Campo etiqueta="Referencia del banco" ayuda="Única por origen: repetirla no duplica el cobro"><input value={d.referencia} onChange={c('referencia')} /></Campo>
      </div>
      <Campo etiqueta="Concepto del movimiento"><input value={d.concepto} onChange={c('concepto')} /></Campo>
      <div className="modal-pie"><button className="boton contorno" onClick={onCerrar}>Cancelar</button><button className="boton" disabled={ocupado || !d.importe || !d.referencia} onClick={() => onGuardar({ ...d, importe: Number(d.importe) })}>Registrar</button></div>
    </Modal>
  );
}
