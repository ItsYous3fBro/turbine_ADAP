import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, eur, fecha, hoyISO } from '../api';
import { useCarga, useAccion, Estado, Modal, Cargando, Campo, Vacio } from '../componentes';

/** CU-28 a CU-30: cobros, cola de revisión y conciliación (pago parcial). */
export default function Cobros() {
  const cobros = useCarga(() => api.get('/cobros'), []);
  const [ejecutar, ocupado] = useAccion();
  const [nuevo, setNuevo] = useState(false);
  const [conciliar, setConciliar] = useState(null);
  const cola = (cobros.datos || []).filter((c) => c.disponible > 0 || c.estado !== 'VINCULADO');

  return (
    <>
      <div className="cabecera">
        <div><h1>Cobros</h1><p className="subtitulo">CU-28 Registrar · CU-29 Conciliar · CU-30 Vincular cobro con factura</p></div>
        <div className="acciones"><button className="boton naranja" onClick={() => setNuevo(true)}>+ Registrar transferencia</button></div>
      </div>
      <div className="tarjeta">
        <h2>Cola de revisión manual</h2>
        <p className="tenue" style={{ marginBottom: 10 }}>Cobros sin factura identificable o con importe sin aplicar. Un cobro se puede repartir entre varias facturas.</p>
        {cola.length === 0 && <Vacio>La cola está vacía.</Vacio>}
        <table><tbody>
          {cola.map((c) => (
            <tr key={c.id}>
              <td><strong>{c.referencia}</strong> · {c.origen}<br /><small className="tenue">{fecha(c.fecha)} · {c.motivoDiscrepancia}</small></td>
              <td><Estado valor={c.estado} /></td>
              <td className="num">{eur(c.importe)}<br /><small className="tenue">sin aplicar {eur(c.disponible)}</small></td>
              <td className="num">{c.disponible > 0 && <button className="boton peq" onClick={() => setConciliar(c)}>Conciliar</button>}</td>
            </tr>
          ))}
        </tbody></table>
      </div>
      <div className="tarjeta">
        <h2>Todos los cobros</h2>
        <Cargando {...cobros} />
        <table>
          <thead><tr><th>Fecha</th><th>Referencia</th><th>Origen</th><th>Estado</th><th className="num">Importe</th><th>Aplicado a</th></tr></thead>
          <tbody>
            {cobros.datos?.map((c) => (
              <tr key={c.id}>
                <td>{fecha(c.fecha)}</td><td>{c.referencia}</td><td>{c.origen}</td><td><Estado valor={c.estado} /></td>
                <td className="num">{eur(c.importe)}</td>
                <td>{c.conciliaciones.map((k) => (
                  <div key={k.id} style={{ opacity: k.estado === 'REVERTIDA' ? 0.5 : 1 }}>
                    <Link to={`/facturas/${k.facturaId}`}>{k.facturaNumero}</Link> {eur(k.importeAplicado)} {k.estado === 'REVERTIDA' && '(revertida)'}
                  </div>
                ))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {nuevo && <ModalNuevo onCerrar={() => setNuevo(false)} onGuardar={(d) =>
        ejecutar(() => api.post('/cobros', d), (r) => r.mensaje).then((r) => { if (r) { setNuevo(false); cobros.recargar(); } })} ocupado={ocupado} />}
      {conciliar && <ModalConciliar cobro={conciliar} onCerrar={() => setConciliar(null)} onGuardar={(d) =>
        ejecutar(() => api.post(`/cobros/${conciliar.id}/conciliar`, d), 'Cobro aplicado a la factura').then((r) => { if (r) { setConciliar(null); cobros.recargar(); } })} />}
    </>
  );
}

function ModalNuevo({ onCerrar, onGuardar, ocupado }) {
  const [d, setD] = useState({ importe: '', fecha: hoyISO(), origen: 'TRANSFERENCIA', referencia: '', concepto: '' });
  const c = (k) => (e) => setD({ ...d, [k]: e.target.value });
  return (
    <Modal titulo="Registrar cobro bancario" onCerrar={onCerrar}>
      <div className="info-caja">Si el concepto contiene el número de factura (p. ej. F2026-0004) el cobro se vincula solo. Si el importe es menor que lo pendiente, se aplica como <b>pago parcial</b>.</div>
      <div className="fila">
        <Campo etiqueta="Importe (€)"><input type="number" step="0.01" value={d.importe} onChange={c('importe')} /></Campo>
        <Campo etiqueta="Fecha"><input type="date" value={d.fecha} onChange={c('fecha')} /></Campo>
      </div>
      <div className="fila">
        <Campo etiqueta="Origen"><select value={d.origen} onChange={c('origen')}><option>TRANSFERENCIA</option><option>REVOLUT</option></select></Campo>
        <Campo etiqueta="Referencia del banco" ayuda="Única por origen: repetirla no duplica el cobro"><input value={d.referencia} onChange={c('referencia')} /></Campo>
      </div>
      <Campo etiqueta="Concepto del movimiento"><input value={d.concepto} onChange={c('concepto')} /></Campo>
      <div className="modal-pie"><button className="boton naranja" disabled={ocupado} onClick={() => onGuardar({ ...d, importe: Number(d.importe) })}>Registrar</button></div>
    </Modal>
  );
}

function ModalConciliar({ cobro, onCerrar, onGuardar }) {
  const facturas = useCarga(() => api.get('/facturas'), []);
  const abiertas = (facturas.datos || []).filter((f) => f.pendiente > 0);
  const [facturaId, setFacturaId] = useState('');
  const [importe, setImporte] = useState(cobro.disponible);
  const elegida = abiertas.find((f) => String(f.id) === facturaId);
  return (
    <Modal titulo={`Conciliar ${cobro.referencia}`} onCerrar={onCerrar}>
      <p style={{ marginBottom: 12 }}>Quedan <strong>{eur(cobro.disponible)}</strong> de este cobro por aplicar.</p>
      <Campo etiqueta="Factura">
        <select value={facturaId} onChange={(e) => {
          setFacturaId(e.target.value);
          const f = abiertas.find((x) => String(x.id) === e.target.value);
          if (f) setImporte(Math.min(f.pendiente, cobro.disponible));
        }}>
          <option value="">Elige una factura pendiente…</option>
          {abiertas.map((f) => <option key={f.id} value={f.id}>{f.numero} · {f.cliente.nombre} · pendiente {eur(f.pendiente)}</option>)}
        </select>
      </Campo>
      <Campo etiqueta="Importe a aplicar (€)" ayuda={elegida && `Máximo ${eur(Math.min(elegida.pendiente, cobro.disponible))}`}>
        <input type="number" step="0.01" value={importe} onChange={(e) => setImporte(e.target.value)} />
      </Campo>
      <div className="modal-pie"><button className="boton naranja" disabled={!facturaId} onClick={() => onGuardar({ facturaId: Number(facturaId), importe: Number(importe) })}>Aplicar</button></div>
    </Modal>
  );
}
