import { Link } from 'react-router-dom';
import { api, eur, haceCuanto, diasDesde, mesLargo } from '../api';
import { useCarga, useSesion, Cabecera, Kpi, TarjetaCab, Cargando, Vacio, Estado, Icono } from '../componentes';
import { infoAviso, enlaceAviso } from './Notificaciones';

/** Pantallas 10 (usuario estándar) y 19 (administración): lo que hay que hacer hoy. */
export default function Inicio() {
  const { admin } = useSesion();
  return admin ? <PanelAdministracion /> : <PanelUsuario />;
}

function Avisos({ notif, max = 4 }) {
  return (
    <div className="tarjeta">
      <TarjetaCab icono="pulso" titulo="Notificaciones"><Link to="/notificaciones" className="enlace-flecha">Ver todo →</Link></TarjetaCab>
      <Cargando {...notif} />
      {notif.datos?.lista.length === 0 && <Vacio>No tienes avisos.</Vacio>}
      {notif.datos?.lista.slice(0, max).map((n) => {
        const t = infoAviso(n.tipo);
        const e = enlaceAviso(n);
        return (
          <div className="item" key={n.id}>
            <div className={`circulo ${t.tono === 'info' ? '' : t.tono}`}><Icono n={t.icono} t={18} /></div>
            <div className="cuerpo">
              <div style={{ fontWeight: n.leida ? 400 : 600 }}>{n.mensaje}</div>
              <small>{haceCuanto(n.fecha)}</small>
            </div>
            {e && <Link to={e[0]} className={`estado ${t.tono}`}>{t.titulo}</Link>}
          </div>
        );
      })}
    </div>
  );
}

function PanelUsuario() {
  const { usuario } = useSesion();
  const notif = useCarga(() => api.get('/notificaciones'), []);
  const facturas = useCarga(() => api.get('/facturas'), []);
  const clientes = useCarga(() => api.get('/clientes'), []);
  const fs = facturas.datos || [];
  const emitidas = fs.filter((f) => f.numero && !f.rectificativa && f.estado !== 'ANULADA');
  const pagadas = emitidas.filter((f) => f.estado === 'PAGADA').length;
  const vencidas = emitidas.filter((f) => f.estado === 'VENCIDA' && f.pendiente > 0);
  const pendientes = emitidas.filter((f) => f.pendiente > 0 && f.estado !== 'VENCIDA').length;
  const borradores = fs.filter((f) => ['BORRADOR', 'APROBADA', 'PENDIENTE_APROBACION'].includes(f.estado));

  return (
    <>
      <Cabecera migas={[['Inicio']]} titulo="Panel de usuario" subtitulo={`Hola, ${usuario.nombre.split(' ')[0]}: resumen de tus clientes y tareas para hoy`}>
        <Link to="/facturas/nueva" className="boton"><Icono n="mas" t={16} /> Nueva factura puntual</Link>
      </Cabecera>
      <div className="kpis">
        <Kpi a="/clientes" icono="edificio" valor={clientes.datos?.length ?? '—'} etiqueta="Clientes" nota="tu cartera" />
        <Kpi a="/facturas" icono="cobros" valor={eur(fs.reduce((s, f) => s + (f.pendiente || 0), 0))} etiqueta="Pendiente de cobro" nota={`${pendientes + vencidas.length} facturas abiertas`} />
        <Kpi a="/facturas" icono="error" tono="mal" valor={vencidas.length} etiqueta="Facturas vencidas" nota={vencidas.length ? 'requieren seguimiento' : 'todo al día'} notaTono={vencidas.length ? 'mal' : 'ok'} />
        <Kpi a="/facturas" icono="facturas" valor={borradores.length} etiqueta="Borradores" nota="sin emitir o esperando aprobación" />
      </div>
      <div className="rejilla-mitad">
        <Avisos notif={notif} />
        <div className="tarjeta">
          <TarjetaCab icono="grafico" titulo="Estado de mis facturas" sub="Facturas emitidas de tus clientes" />
          {emitidas.length === 0 ? <Vacio>Aún no hay facturas emitidas.</Vacio> : (
            <Dona partes={[['Pagadas', pagadas, 'var(--ok)'], ['Pendientes', pendientes, 'var(--aviso)'], ['Vencidas', vencidas.length, 'var(--mal)']]} />
          )}
        </div>
      </div>
      <div className="tarjeta">
        <TarjetaCab icono="error" titulo="Facturas vencidas" sub="Los recordatorios se envían solos salvo que estén pausados" />
        {vencidas.length === 0 ? <Vacio>Ninguna factura vencida.</Vacio> : (
          <div className="tabla-caja"><table>
            <thead><tr><th>Nº factura</th><th>Cliente</th><th>Venció</th><th className="num">Pendiente</th><th>Recordatorios</th></tr></thead>
            <tbody>{vencidas.map((f) => (
              <tr key={f.id}>
                <td><Link to={`/facturas/${f.id}`}>{f.numero}</Link></td><td>{f.cliente.nombre}</td>
                <td>hace {diasDesde(f.fechaVencimiento)} días</td><td className="num rojo">{eur(f.pendiente)}</td>
                <td>{f.recordatoriosPausados ? <Estado valor="PAUSADA" texto="Pausados" /> : f.incobrable ? <Estado valor="CANCELADA" texto="Incobrable" /> : <Estado valor="ACTIVA" texto="Activos" />}</td>
              </tr>
            ))}</tbody>
          </table></div>
        )}
      </div>
    </>
  );
}

function PanelAdministracion() {
  const { usuario } = useSesion();
  const mes = new Date().toISOString().slice(0, 7);
  const notif = useCarga(() => api.get('/notificaciones'), []);
  const aprob = useCarga(() => api.get('/aprobaciones'), []);
  const dash = useCarga(() => api.get(`/informes/dashboard?mes=${mes}`), []);
  const cobros = useCarga(() => api.get('/cobros'), []);
  const facturas = useCarga(() => api.get('/facturas'), []);

  const pend = aprob.datos?.pendientes || [];
  const viejas = pend.filter((s) => diasDesde(s.fechaSolicitud) >= 2).length;
  const sinCuadrar = (cobros.datos || []).filter((c) => c.disponible > 0);
  const vencidas = (facturas.datos || []).filter((f) => f.estado === 'VENCIDA' && f.pendiente > 0 && !f.incobrable);
  const d = dash.datos;
  const max = d ? Math.max(1, d.facturado, d.cobrado, d.pendiente, d.vencido) : 1;

  return (
    <>
      <Cabecera migas={[['Inicio']]} titulo="Panel de administración"
        subtitulo={`Hola, ${usuario.nombre.split(' ')[0]}: lo que necesita tu revisión hoy (aprobaciones, cobros y facturas vencidas)`}>
        <Link to="/facturas/nueva" className="boton"><Icono n="mas" t={16} /> Nueva factura puntual</Link>
      </Cabecera>
      <div className="kpis">
        <Kpi a="/aprobaciones" icono="reloj" valor={pend.length} etiqueta="Por aprobar" nota={viejas ? `${viejas} llevan más de 2 días` : 'ninguna atrasada'} notaTono={viejas ? 'aviso' : 'ok'} />
        <Kpi a="/cobros" icono="cobros" valor={sinCuadrar.length} etiqueta="Cobros en revisión" nota={`${eur(sinCuadrar.reduce((s, c) => s + c.disponible, 0))} sin cuadrar`} />
        <Kpi a="/facturas" icono="error" tono="mal" valor={vencidas.length} etiqueta="Facturas vencidas" nota={eur(vencidas.reduce((s, f) => s + f.pendiente, 0))} notaTono="mal" />
        <Kpi a="/dashboard" icono="grafico" valor={d ? eur(d.pendiente) : '—'} etiqueta="Pendiente de cobro" nota="total de facturas abiertas" />
      </div>
      <div className="rejilla-2">
        <div className="tarjeta">
          <TarjetaCab icono="reloj" titulo="Aprobaciones pendientes"><Link to="/aprobaciones" className="enlace-flecha">Ver todas →</Link></TarjetaCab>
          <Cargando {...aprob} />
          {pend.length === 0 ? <Vacio>No hay nada pendiente de aprobar.</Vacio> : (
            <div className="tabla-caja"><table>
              <thead><tr><th>Tipo</th><th>Cliente</th><th className="num">Importe</th><th>Solicitado por</th><th></th></tr></thead>
              <tbody>{pend.slice(0, 5).map((s) => {
                const propia = s.creadaPor.id === usuario.id;
                return (
                  <tr key={s.id}>
                    <td><Estado valor={s.rectificativa ? 'RECTIFICADA' : 'APROBADA'} texto={s.rectificativa ? 'Rectificativa' : 'Factura'} /></td>
                    <td>{s.cliente.nombre}<span className="sub">{haceCuanto(s.fechaSolicitud)}</span></td>
                    <td className="num">{eur(s.total)}</td>
                    <td>{propia ? 'Tú' : s.creadaPor.nombre}</td>
                    <td className="num"><Link to="/aprobaciones" className="boton contorno peq">{propia ? 'Reasignar' : 'Revisar'}</Link></td>
                  </tr>
                );
              })}</tbody>
            </table></div>
          )}
        </div>
        <div className="tarjeta">
          <TarjetaCab icono="grafico" titulo={`Cobro de ${d ? mesLargo(d.mes).split(' ')[0] : 'este mes'}`} />
          {d && [
            ['Facturado en el mes', d.facturado, ''],
            ['Cobrado en el mes', d.cobrado, 'ok'],
            ['Pendiente (total)', d.pendiente, 'aviso'],
            ['Vencido (total)', d.vencido, 'mal'],
          ].map(([t, v, tono]) => (
            <div key={t} style={{ marginBottom: 12 }}>
              <div className="resumen-linea" style={{ padding: '0 0 5px' }}><span>{t}</span><span className="fuerte">{eur(v)}</span></div>
              <div className={`barra-progreso ${tono}`}><div style={{ width: `${(100 * v) / max}%` }} /></div>
            </div>
          ))}
          <h4 style={{ margin: '16px 0 6px', fontSize: 14 }}>Cobros sin cuadrar</h4>
          {sinCuadrar.length === 0 ? <p className="tenue">Todos los cobros están conciliados.</p> : sinCuadrar.slice(0, 3).map((c) => (
            <p key={c.id} style={{ fontSize: 13, marginBottom: 4 }}><span className="naranja">●</span> {c.origen.toLowerCase()} · {eur(c.disponible)} <span className="tenue">{c.motivoDiscrepancia || c.referencia}</span></p>
          ))}
          <Link to="/dashboard" className="boton contorno ancho" style={{ marginTop: 12 }}><Icono n="dashboard" t={16} /> Abrir dashboard financiero</Link>
        </div>
      </div>
      <Avisos notif={notif} max={5} />
    </>
  );
}

/** Anillo de partes de un total, con leyenda y porcentajes (pocas categorías). */
export function Dona({ partes }) {
  const total = partes.reduce((s, p) => s + p[1], 0) || 1;
  const R = 52, C = 2 * Math.PI * R;
  let acum = 0;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 36, flexWrap: 'wrap' }}>
      <svg width="170" height="170" viewBox="0 0 140 140" role="img" aria-label={partes.map((p) => `${p[0]}: ${p[1]}`).join(', ')}>
        <circle cx="70" cy="70" r={R} fill="none" style={{ stroke: '#14284a' }} strokeWidth="18" />
        {partes.filter((p) => p[1] > 0).map(([n, v, c]) => {
          const largo = (C * v) / total;
          const seg = <circle key={n} cx="70" cy="70" r={R} fill="none" style={{ stroke: c }} strokeWidth="18"
            strokeDasharray={`${Math.max(0, largo - 2)} ${C}`} strokeDashoffset={-acum} transform="rotate(-90 70 70)"><title>{`${n}: ${v}`}</title></circle>;
          acum += largo;
          return seg;
        })}
        <text x="70" y="68" textAnchor="middle" style={{ fill: '#eef3fb' }} fontSize="26" fontWeight="700">{total}</text>
        <text x="70" y="86" textAnchor="middle" style={{ fill: '#8596b0' }} fontSize="11">facturas</text>
      </svg>
      <div className="dona-leyenda">
        {partes.map(([n, v, c]) => (
          <div key={n}><i style={{ background: c }} />{n}<b>{v} · {Math.round((100 * v) / total)} %</b></div>
        ))}
      </div>
    </div>
  );
}
