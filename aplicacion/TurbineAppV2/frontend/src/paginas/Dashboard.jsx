import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, eur, mesLargo } from '../api';
import { useCarga, Cargando, Vacio, Cabecera, TarjetaCab } from '../componentes';

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const etiquetaMes = (m) => { const [a, n] = m.split('-'); return `${MESES[Number(n) - 1]} ${a.slice(2)}`; };
// Dos series: azul de marca y verde (se distinguen también con daltonismo; leyenda y tooltip siempre visibles)
const SERIES = [['facturado', 'Facturado', '#1375fe'], ['cobrado', 'Cobrado', '#2bc48a']];

/** Pantalla 35 · CU-37 Dashboard financiero (solo administradores, no modifica datos). */
export default function Dashboard() {
  const [mes, setMes] = useState(new Date().toISOString().slice(0, 7));
  const d = useCarga(() => api.get(`/informes/dashboard?mes=${mes}`), [mes]);
  const x = d.datos;
  const pctCobrado = x && x.facturado > 0 ? Math.round((100 * x.cobrado) / x.facturado) : null;
  return (
    <>
      <Cabecera migas={[['Inicio', '/']]} titulo="Dashboard financiero" subtitulo="Evolución de la facturación y del cobro frente al objetivo del periodo">
        <input type="month" value={mes} onChange={(e) => setMes(e.target.value)} style={{ width: 'auto' }} aria-label="Mes" />
      </Cabecera>
      <Cargando {...d} />
      {x && <>
        <div className="kpis">
          <div className="kpi kpi-simple" style={{ display: 'block' }}><div className="tenue">Facturado en {mesLargo(x.mes)}</div><div className="v">{eur(x.facturado)}</div><div className="tenue">{x.facturasEmitidas} facturas emitidas</div></div>
          <div className="kpi kpi-simple" style={{ display: 'block' }}><div className="tenue">Cobrado en el mes</div><div className="v ok">{eur(x.cobrado)}</div><div className="tenue">{pctCobrado !== null ? `${pctCobrado} % de lo facturado` : '—'}</div></div>
          <div className="kpi kpi-simple" style={{ display: 'block' }}><div className="tenue">Pendiente de cobro</div><div className="v aviso">{eur(x.pendiente)}</div><div className="tenue">total de facturas abiertas</div></div>
          <div className="kpi kpi-simple" style={{ display: 'block' }}><div className="tenue">Vencido</div><div className="v mal">{eur(x.vencido)}</div><div className="tenue">parte de lo pendiente fuera de plazo</div></div>
        </div>
        <div className="rejilla-2">
          <div className="tarjeta">
            <TarjetaCab icono="dashboard" titulo="Facturado y cobrado por mes" sub="Últimos 6 meses" />
            <Grafico datos={x.evolucion} />
          </div>
          <div className="tarjeta">
            <TarjetaCab icono="objetivo" titulo="Objetivo del mes" />
            {x.objetivo ? <>
              <p style={{ fontSize: 34, fontWeight: 700 }}>{x.cumplimiento} %</p>
              <p className="tenue" style={{ marginBottom: 10 }}>{eur(x.facturado)} de {eur(x.objetivo)}</p>
              <div className={`barra-progreso ${x.cumplimiento >= 100 ? 'ok' : ''}`}><div style={{ width: `${Math.min(100, x.cumplimiento)}%` }} /></div>
            </> : <Vacio>Sin objetivo definido: se muestran los datos sin comparativa.</Vacio>}
            <h4 style={{ margin: '24px 0 10px', fontWeight: 500, fontSize: 16 }}>Por revisar</h4>
            <Link to="/aprobaciones" className="boton contorno ancho" style={{ justifyContent: 'space-between' }}>Aprobaciones pendientes <b>{x.aprobacionesPendientes}</b></Link>
            <Link to="/cobros" className="boton contorno ancho" style={{ justifyContent: 'space-between', marginTop: 8 }}>Cobros en la cola de revisión <b>{x.cobrosEnRevision}</b></Link>
          </div>
        </div>
        <div className="tarjeta">
          <TarjetaCab icono="clientes" titulo="Clientes con más deuda" />
          {x.deudores.length === 0 ? <Vacio>Nadie debe nada.</Vacio> : (
            <div className="tabla-caja"><table>
              <thead><tr><th>Cliente</th><th className="num">Facturas vencidas</th><th className="num">Deuda</th><th style={{ width: '35%' }}></th></tr></thead>
              <tbody>{x.deudores.map((r) => (
                <tr key={r.clienteId}>
                  <td><Link to={`/clientes/${r.clienteId}`}>{r.cliente}</Link></td>
                  <td className="num">{r.facturasVencidas}</td>
                  <td className="num"><b>{eur(r.deuda)}</b></td>
                  <td><div className={`barra-progreso ${r.facturasVencidas ? 'mal' : 'aviso'}`}><div style={{ width: `${(100 * r.deuda) / x.deudores[0].deuda}%` }} /></div></td>
                </tr>
              ))}</tbody>
            </table></div>
          )}
        </div>
      </>}
    </>
  );
}

/** Barras agrupadas (facturado frente a cobrado): un solo eje, leyenda y valores al pasar el ratón. */
function Grafico({ datos }) {
  const [hover, setHover] = useState(null);
  const W = 680, H = 260, izq = 64, abajo = 28, arriba = 12;
  const max = Math.max(1, ...datos.flatMap((m) => [m.facturado, m.cobrado]));
  const paso = niceStep(max / 4);
  const tope = Math.ceil(max / paso) * paso;
  const y = (v) => arriba + (H - arriba - abajo) * (1 - v / tope);
  const grupo = (W - izq) / datos.length;
  const ancho = Math.min(24, grupo / 3);
  return (
    <div>
      <div className="leyenda">{SERIES.map(([, n, c]) => <span key={n}><i style={{ background: c }} />{n}</span>)}</div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto' }} role="img" aria-label="Facturado y cobrado por mes">
        {Array.from({ length: Math.round(tope / paso) + 1 }, (_, i) => i * paso).map((v) => (
          <g key={v}>
            <line x1={izq} x2={W} y1={y(v)} y2={y(v)} style={{ stroke: '#1c2e4a' }} />
            <text x={izq - 8} y={y(v) + 4} textAnchor="end" fontSize="11" style={{ fill: '#8596b0' }}>{v.toLocaleString('es-ES')} €</text>
          </g>
        ))}
        {datos.map((m, i) => {
          const cx = izq + grupo * i + grupo / 2;
          return (
            <g key={m.mes} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect x={izq + grupo * i} y={arriba} width={grupo} height={H - arriba - abajo} style={{ fill: hover === i ? '#0f1e35' : 'transparent' }} />
              {SERIES.map(([k, , c], j) => {
                const v = m[k];
                const x0 = cx - ancho - 1 + j * (ancho + 2);
                const h = Math.max(0, y(0) - y(v));
                return v > 0 ? <path key={k} d={barra(x0, y(v), ancho, h)} style={{ fill: c }} /> : null;
              })}
              <text x={cx} y={H - 8} textAnchor="middle" fontSize="11" style={{ fill: '#8596b0' }}>{etiquetaMes(m.mes)}</text>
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
