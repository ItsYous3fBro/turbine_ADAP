import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, eur } from '../api';
import { useCarga, Cargando, Vacio } from '../componentes';

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const etiquetaMes = (m) => { const [a, n] = m.split('-'); return `${MESES[Number(n) - 1]} ${a.slice(2)}`; };
const SERIES = [['facturado', 'Facturado', '#3e6fa8'], ['cobrado', 'Cobrado', '#f26b3a']];

/** CU-37 Consultar dashboard financiero (solo administradores, no modifica datos). */
export default function Dashboard() {
  const [mes, setMes] = useState(new Date().toISOString().slice(0, 7));
  const d = useCarga(() => api.get(`/informes/dashboard?mes=${mes}`), [mes]);
  const x = d.datos;
  return (
    <>
      <div className="cabecera">
        <div><h1>Dashboard financiero</h1><p className="subtitulo">CU-37 · indicadores del periodo y cumplimiento del objetivo</p></div>
        <div className="acciones"><input type="month" value={mes} onChange={(e) => setMes(e.target.value)} /></div>
      </div>
      <Cargando {...d} />
      {x && <>
        <div className="kpis">
          <div className="kpi"><div className="v">{eur(x.facturado)}</div><div className="l">Facturado en el mes ({x.facturasEmitidas} facturas)</div></div>
          <div className="kpi"><div className="v">{eur(x.cobrado)}</div><div className="l">Cobrado en el mes</div></div>
          <div className="kpi claro"><div className="v">{eur(x.pendiente)}</div><div className="l">Pendiente de cobro (total)</div></div>
          <div className="kpi claro"><div className="v" style={{ color: 'var(--mal)' }}>{eur(x.vencido)}</div><div className="l">De ello, vencido</div></div>
        </div>
        <div className="rejilla-2">
          <div className="tarjeta">
            <h2>Últimos 6 meses</h2>
            <Grafico datos={x.evolucion} />
          </div>
          <div className="tarjeta">
            <h2>Objetivo mensual</h2>
            {x.objetivo ? <>
              <p style={{ fontSize: 28, fontWeight: 800, color: 'var(--azul)' }}>{x.cumplimiento}%</p>
              <p className="tenue" style={{ marginBottom: 8 }}>{eur(x.facturado)} de {eur(x.objetivo)}</p>
              <div className="barra-progreso"><div style={{ width: `${Math.min(100, x.cumplimiento)}%` }} /></div>
            </> : <Vacio>Sin objetivo definido: se muestran los datos sin comparativa.</Vacio>}
            <h2 style={{ marginTop: 22 }}>Por revisar</h2>
            <p><Link to="/aprobaciones">{x.aprobacionesPendientes} aprobaciones pendientes</Link></p>
            <p><Link to="/cobros">{x.cobrosEnRevision} cobros en la cola de revisión</Link></p>
          </div>
        </div>
        <div className="tarjeta">
          <h2>Clientes con más deuda</h2>
          {x.deudores.length === 0 ? <Vacio>Nadie debe nada.</Vacio> : (
            <table>
              <thead><tr><th>Cliente</th><th className="num">Facturas vencidas</th><th className="num">Deuda</th></tr></thead>
              <tbody>{x.deudores.map((r) => (
                <tr key={r.clienteId}><td><Link to={`/clientes/${r.clienteId}`}>{r.cliente}</Link></td><td className="num">{r.facturasVencidas}</td><td className="num"><strong>{eur(r.deuda)}</strong></td></tr>
              ))}</tbody>
            </table>
          )}
        </div>
      </>}
    </>
  );
}

/** Barras agrupadas (facturado frente a cobrado), un solo eje, leyenda y valor al pasar el ratón. */
function Grafico({ datos }) {
  const [hover, setHover] = useState(null);
  const W = 640, H = 240, izq = 56, abajo = 28, arriba = 12;
  const max = Math.max(1, ...datos.flatMap((m) => [m.facturado, m.cobrado]));
  const paso = niceStep(max / 4);
  const tope = Math.ceil(max / paso) * paso;
  const y = (v) => arriba + (H - arriba - abajo) * (1 - v / tope);
  const grupo = (W - izq) / datos.length;
  const ancho = Math.min(26, grupo / 3);
  return (
    <div>
      <div style={{ display: 'flex', gap: 16, marginBottom: 8, fontSize: 13 }}>
        {SERIES.map(([, n, c]) => <span key={n}><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: c, marginRight: 6 }} />{n}</span>)}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto' }} role="img" aria-label="Facturado y cobrado por mes">
        {Array.from({ length: Math.round(tope / paso) + 1 }, (_, i) => i * paso).map((v) => (
          <g key={v}>
            <line x1={izq} x2={W} y1={y(v)} y2={y(v)} stroke="#e7e2d8" />
            <text x={izq - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="#6b7383">{v.toLocaleString('es-ES')} €</text>
          </g>
        ))}
        {datos.map((m, i) => {
          const cx = izq + grupo * i + grupo / 2;
          return (
            <g key={m.mes} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect x={izq + grupo * i} y={arriba} width={grupo} height={H - arriba - abajo} fill={hover === i ? '#f3eee4' : 'transparent'} />
              {SERIES.map(([k, , c], j) => {
                const v = m[k];
                const x0 = cx - ancho - 1 + j * (ancho + 2);
                const h = Math.max(0, y(0) - y(v));
                return v > 0 ? <path key={k} d={barra(x0, y(v), ancho, h)} fill={c} /> : null;
              })}
              <text x={cx} y={H - 8} textAnchor="middle" fontSize="11" fill="#6b7383">{etiquetaMes(m.mes)}</text>
            </g>
          );
        })}
      </svg>
      <p className="tenue" style={{ minHeight: 20, fontSize: 13 }}>
        {hover !== null ? `${etiquetaMes(datos[hover].mes)}: facturado ${eur(datos[hover].facturado)} · cobrado ${eur(datos[hover].cobrado)}` : 'Pasa el ratón por un mes para ver los importes.'}
      </p>
    </div>
  );
}

function barra(x, yTop, w, h) {
  const r = Math.min(4, h, w / 2);
  return `M${x},${yTop + h} V${yTop + r} Q${x},${yTop} ${x + r},${yTop} H${x + w - r} Q${x + w},${yTop} ${x + w},${yTop + r} V${yTop + h} Z`;
}

function niceStep(v) {
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
}
