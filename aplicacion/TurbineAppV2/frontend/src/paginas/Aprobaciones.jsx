import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, eur, fecha, fechaHora } from '../api';
import { useCarga, useAccion, useSesion, Estado, Cargando, Vacio, Cabecera, Pestanas, Confirmar, Icono } from '../componentes';

/** Pantalla 24 · CU-18 / CU-19: bandeja única de aprobación (interfaz Aprobable) con el principio de los cuatro ojos. */
export default function Aprobaciones() {
  const { usuario, admin } = useSesion();
  const a = useCarga(() => api.get('/aprobaciones'), []);
  const [ejecutar, ocupado] = useAccion();
  const [tipo, setTipo] = useState('TODAS');
  const [q, setQ] = useState('');
  const [rechazar, setRechazar] = useState(null);
  const pend = a.datos?.pendientes || [];
  const deTipo = (s) => tipo === 'TODAS' || (tipo === 'RECT' ? s.rectificativa : !s.rectificativa);
  const visibles = pend.filter((s) => deTipo(s) && (s.cliente.nombre + ' ' + s.creadaPor.nombre).toLowerCase().includes(q.toLowerCase()));
  const resolver = (s, aprobar, motivo) => ejecutar(() => api.post(`/aprobaciones/${s.id}/resolver`, { aprobar, motivo }),
    aprobar ? 'Operación aprobada: ya se puede emitir' : 'Solicitud rechazada: la factura vuelve a borrador').then(() => { setRechazar(null); a.recargar(); });

  return (
    <>
      <Cabecera migas={[['Inicio', '/']]} titulo="Aprobaciones pendientes" subtitulo="Facturas fuera de lo habitual y rectificaciones retenidas hasta que otro administrador las revise" />
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <Pestanas valor={tipo} onCambio={setTipo} opciones={[
          ['TODAS', 'Todas', pend.length], ['FACT', 'Factura', pend.filter((s) => !s.rectificativa).length], ['RECT', 'Rectificativa', pend.filter((s) => s.rectificativa).length],
        ]} />
        <div className="filtros" style={{ marginBottom: 18 }}>
          <span className="buscar" style={{ minWidth: 300 }}><Icono n="buscar" t={16} /><input placeholder="Buscar cliente o solicitante…" value={q} onChange={(e) => setQ(e.target.value)} /></span>
        </div>
      </div>
      <Cargando {...a} />
      <div className="tabla-caja">
        <table>
          <thead><tr><th>Tipo</th><th>Cliente</th><th>Detalle y motivo de retención</th><th>Solicitado por</th><th>Fecha</th><th>Acciones</th></tr></thead>
          <tbody>
            {visibles.map((s) => {
              const propia = s.creadaPor.id === usuario.id;
              return (
                <tr key={s.id}>
                  <td><Estado valor={s.rectificativa ? 'RECTIFICADA' : 'APROBADA'} texto={s.rectificativa ? 'Rectificativa' : 'Factura'} /></td>
                  <td>{s.cliente.nombre}</td>
                  <td><Link to={`/facturas/${s.facturaId}`}>{s.rectificativa ? 'Rectificativa' : 'Borrador'} · {eur(s.total)}</Link><span className="sub">{s.motivo}</span></td>
                  <td>{s.creadaPor.nombre}{propia && <span className="tenue"> (tú)</span>}</td>
                  <td>{fecha(s.fechaSolicitud)}</td>
                  <td>
                    {!admin ? <span className="tenue">La resuelve un administrador</span>
                      : propia ? <span className="estado aviso" title="Principio de los cuatro ojos (FR16)">La creaste tú: debe aprobarla otra persona</span>
                      : <div className="acciones">
                          <button className="boton peq" disabled={ocupado} onClick={() => resolver(s, true)}>Aprobar</button>
                          <button className="boton peligro-contorno peq" disabled={ocupado} onClick={() => setRechazar(s)}>Rechazar</button>
                        </div>}
                  </td>
                </tr>
              );
            })}
            {a.datos && visibles.length === 0 && <tr><td colSpan={6}><Vacio>No hay operaciones pendientes de aprobar.</Vacio></td></tr>}
          </tbody>
        </table>
      </div>
      <p className="tenue" style={{ fontSize: 13, margin: '10px 0 26px' }}>ⓘ Una solicitud creada por ti no la puedes aprobar ni rechazar (cuatro ojos). Al rechazar, la factura vuelve a borrador y quien la pidió recibe el motivo.</p>

      <h2 style={{ fontSize: 18, fontWeight: 500, marginBottom: 12 }}>Resueltas recientemente</h2>
      <div className="tabla-caja">
        <table>
          <thead><tr><th>Cliente</th><th className="num">Importe</th><th>Motivo de retención</th><th>Resolución</th><th>Solicitó → resolvió</th><th>Fecha</th></tr></thead>
          <tbody>
            {a.datos?.recientes.map((s) => (
              <tr key={s.id}>
                <td><Link to={`/facturas/${s.facturaId}`}>{s.cliente.nombre}</Link></td><td className="num">{eur(s.total)}</td>
                <td className="tenue">{s.motivo}</td>
                <td><Estado valor={s.estado} />{s.motivoDecision && <span className="sub">{s.motivoDecision}</span>}</td>
                <td>{s.creadaPor.nombre} → {s.resueltaPor?.nombre}</td><td>{fechaHora(s.fechaResolucion)}</td>
              </tr>
            ))}
            {a.datos?.recientes.length === 0 && <tr><td colSpan={6}><Vacio>Ninguna.</Vacio></td></tr>}
          </tbody>
        </table>
      </div>

      {rechazar && (
        <Confirmar titulo="Rechazar solicitud" sub={`${rechazar.rectificativa ? 'Rectificativa' : 'Factura'} · ${rechazar.cliente.nombre} · ${eur(rechazar.total)}`} icono="error"
          motivo="Motivo del rechazo" textoBoton="Confirmar rechazo" ocupado={ocupado} onCerrar={() => setRechazar(null)}
          onConfirmar={(m) => resolver(rechazar, false, m)}>
          <p className="tenue" style={{ marginBottom: 12, fontSize: 13 }}>{rechazar.creadaPor.nombre} recibirá el motivo y la factura volverá a borrador.</p>
        </Confirmar>
      )}
    </>
  );
}
