import { useEffect, useState, useCallback, createContext, useContext, useMemo } from 'react';
import { Link } from 'react-router-dom';

export const Sesion = createContext(null);
export const useSesion = () => useContext(Sesion);

// ------------------------------------------------------------------ Estados

const ETIQUETAS = {
  BORRADOR: 'Borrador', PENDIENTE_APROBACION: 'Pendiente aprobación', APROBADA: 'Aprobada', EMITIDA: 'Emitida',
  ENVIADA: 'Enviada', NO_NOTIFICADA: 'No notificada', VENCIDA: 'Vencida', PAGADA: 'Pagada', RECTIFICADA: 'Rectificada',
  ANULADA: 'Anulada', ACTIVO: 'Activo', INCOMPLETO: 'Incompleto', BAJA_PENDIENTE: 'Baja pendiente', DADO_DE_BAJA: 'Dado de baja',
  ACTIVA: 'Activa', PAUSADA: 'Pausada', CANCELADA: 'Cancelada', PROGRAMADA: 'Programada', PENDIENTE: 'Pendiente',
  RECHAZADA: 'Rechazada', VINCULADO: 'Vinculado', EN_REVISION: 'En revisión', NO_IDENTIFICADO: 'Sin identificar',
  VIGENTE: 'Vigente', REVERTIDA: 'Revertida', ABIERTA: 'Abierta', CERRADA: 'Cerrada', ABIERTO: 'Abierto', CERRADO: 'Cerrado',
  ENTREGADO: 'Entregado', PUNTUAL: 'Puntual', RECURRENTE: 'Recurrente', PRORRATEO: 'Prorrateo',
  ALTA: 'Alta', MEDIA: 'Media', BAJA: 'Baja', COMPLETA: 'Correcto', INCOMPLETA: 'Incompleta',
};
const TONOS = {
  PAGADA: 'ok', ENVIADA: 'info', EMITIDA: 'info', APROBADA: 'info', VINCULADO: 'ok', ACTIVO: 'ok', ACTIVA: 'ok', VIGENTE: 'ok',
  ENTREGADO: 'ok', CERRADA: 'ok', CERRADO: 'gris', VENCIDA: 'mal', NO_NOTIFICADA: 'aviso', RECHAZADA: 'mal', NO_IDENTIFICADO: 'mal',
  ANULADA: 'gris', RECTIFICADA: 'violeta', DADO_DE_BAJA: 'gris', CANCELADA: 'gris', REVERTIDA: 'gris',
  PENDIENTE_APROBACION: 'aviso', PENDIENTE: 'aviso', EN_REVISION: 'aviso', BAJA_PENDIENTE: 'aviso', INCOMPLETO: 'aviso',
  PAUSADA: 'aviso', ABIERTA: 'aviso', ABIERTO: 'info', BORRADOR: 'gris', ALTA: 'mal', MEDIA: 'aviso', BAJA: 'info',
  COMPLETA: 'ok', INCOMPLETA: 'mal', PROGRAMADA: 'info',
};
export const etiqueta = (e) => ETIQUETAS[e] || e;

export function Estado({ valor, texto }) {
  if (!valor) return null;
  const fallido = valor.startsWith('FALLIDO') || valor.startsWith('REBOTADO');
  const tono = fallido ? 'mal' : TONOS[valor] || 'gris';
  return <span className={`estado ${tono}`}>{texto || (fallido ? 'Rebotado' : etiqueta(valor))}</span>;
}

// ------------------------------------------------------------------ Iconos (trazo, 24×24)

const TRAZOS = {
  inicio: 'M3 10.5 12 3l9 7.5M5 9v11h5v-6h4v6h5V9',
  clientes: 'M16 20v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V20M9 10.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M22 20v-1.5a4 4 0 0 0-3-3.87M16 3.63a3.5 3.5 0 0 1 0 6.75',
  facturas: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h8M8 9h2',
  aprobaciones: 'M9 4H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2M9 2h6v4H9zM9 14l2 2 4-4',
  cobros: 'M18 6.5A7.5 7.5 0 1 0 18 17.5M3 10h10M3 14h10',
  incidencias: 'M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01',
  correo: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6',
  dashboard: 'M3 3v18h18M8 17v-5M13 17V8M18 17v-9',
  procesos: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  auditoria: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4',
  campana: 'M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0',
  buscar: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35',
  mas: 'M12 5v14M5 12h14',
  flecha: 'M5 12h14M13 6l6 6-6 6',
  atras: 'M19 12H5M11 18l-6-6 6-6',
  reloj: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
  error: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM15 9l-6 6M9 9l6 6',
  correcto: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM8 12l3 3 5-6',
  candado: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
  salir: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
  usuario: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  descargar: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
  enlace: 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7',
  enviar: 'M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z',
  pausa: 'M10 15V9M14 15V9M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z',
  play: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM10 8l6 4-6 4z',
  editar: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
  alerta: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 8v4M12 16h.01',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01',
  edificio: 'M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M2 21h20M8 7h4M8 11h4M8 15h4',
  papelera: 'M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6',
  tarjeta: 'M2 5h20v14H2zM2 10h20M6 15h4',
  grafico: 'M21.2 15.9A10 10 0 1 1 8 2.8M22 12A10 10 0 0 0 12 2v10z',
  pulso: 'M22 12h-4l-3 9L9 3l-3 9H2',
  ojo: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  cerrar: 'M18 6 6 18M6 6l12 12',
  repetir: 'M17 1l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3',
  objetivo: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
};

export function Icono({ n, t = 20, grosor = 1.8, style }) {
  return (
    <svg width={t} height={t} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={grosor}
      strokeLinecap="round" strokeLinejoin="round" style={style} aria-hidden="true">
      <path d={TRAZOS[n] || TRAZOS.info} />
    </svg>
  );
}

// ------------------------------------------------------------------ Estructura de página

/** Migas + título + subtítulo + acciones, como en todas las pantallas del diseño. */
export function Cabecera({ migas = [], titulo, subtitulo, children, insignia }) {
  return (
    <div className="cabecera">
      <div>
        {migas.length > 0 && (
          <div className="migas">
            {migas.map(([texto, a], i) => (
              <span key={i} style={{ display: 'contents' }}>
                {a ? <Link to={a}>{texto}</Link> : <span>{texto}</span>}
                <span>›</span>
              </span>
            ))}
          </div>
        )}
        <h1>{titulo} {insignia}</h1>
        {subtitulo && <p className="subtitulo">{subtitulo}</p>}
      </div>
      {children && <div className="acciones">{children}</div>}
    </div>
  );
}

export function Kpi({ icono, tono, valor, etiqueta: et, nota, notaTono, a }) {
  const cuerpo = (
    <>
      {icono && <div className={`icono ${tono || ''}`}><Icono n={icono} t={40} grosor={1.6} /></div>}
      <div>
        <div className="v">{valor}</div>
        <div className="l">{et}</div>
        {nota && <div className={`n ${notaTono || ''}`}>{nota}</div>}
      </div>
    </>
  );
  return a ? <Link to={a} className="kpi">{cuerpo}</Link> : <div className="kpi">{cuerpo}</div>;
}

export function TarjetaCab({ icono, titulo, sub, children }) {
  return (
    <div className="tarjeta-cab">
      <div className="titulo">
        {icono && <Icono n={icono} t={22} />}
        <div>{titulo}{sub && <small>{sub}</small>}</div>
      </div>
      {children}
    </div>
  );
}

export function Pestanas({ opciones, valor, onCambio }) {
  return (
    <div className="pestanas" role="tablist">
      {opciones.map(([v, texto, cuenta]) => (
        <button key={v} role="tab" aria-selected={valor === v} className={valor === v ? 'activa' : ''} onClick={() => onCambio(v)}>
          {texto}{cuenta !== undefined && <span className="cuenta">{cuenta}</span>}
        </button>
      ))}
    </div>
  );
}

export function Caja({ tipo = 'info', titulo, children, icono }) {
  const ic = icono || { info: 'info', aviso: 'alerta', mal: 'alerta', ok: 'correcto' }[tipo];
  return (
    <div className={`caja ${tipo}`}>
      <Icono n={ic} t={18} />
      <div>{titulo && <span className="titulo-caja">{titulo}</span>}{children}</div>
    </div>
  );
}

/** Pagina una lista en el cliente (la demo maneja pocas decenas de filas). */
export function usePaginacion(lista, porPagina = 10) {
  const [pagina, setPagina] = useState(1);
  const total = lista.length;
  const paginas = Math.max(1, Math.ceil(total / porPagina));
  useEffect(() => { if (pagina > paginas) setPagina(1); }, [paginas, pagina]);
  const visibles = useMemo(() => lista.slice((pagina - 1) * porPagina, pagina * porPagina), [lista, pagina, porPagina]);
  return { visibles, pagina, paginas, setPagina, total, desde: total ? (pagina - 1) * porPagina + 1 : 0, hasta: Math.min(total, pagina * porPagina) };
}

export function PiePaginacion({ p, nombre = 'elementos' }) {
  return (
    <div className="tabla-pie">
      <span>Mostrando {p.desde}–{p.hasta} de {p.total} {nombre}</span>
      {p.paginas > 1 && (
        <div className="paginas">
          <button disabled={p.pagina === 1} onClick={() => p.setPagina(p.pagina - 1)} aria-label="Anterior">‹</button>
          {Array.from({ length: p.paginas }, (_, i) => i + 1).map((n) => (
            <button key={n} className={n === p.pagina ? 'activa' : ''} onClick={() => p.setPagina(n)}>{n}</button>
          ))}
          <button disabled={p.pagina === p.paginas} onClick={() => p.setPagina(p.pagina + 1)} aria-label="Siguiente">›</button>
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ Datos y acciones

/** Carga datos de la API y expone {datos, error, cargando, recargar}. */
export function useCarga(fn, deps = []) {
  const [estado, setEstado] = useState({ datos: null, error: null, cargando: true });
  const recargar = useCallback(() => {
    setEstado((e) => ({ ...e, cargando: true }));
    return fn()
      .then((datos) => setEstado({ datos, error: null, cargando: false }))
      .catch((error) => setEstado({ datos: null, error: error.message, cargando: false }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => { recargar(); }, [recargar]);
  return { ...estado, recargar };
}

/** Avisos flotantes (éxito / error) para toda la aplicación. */
export const Avisos = createContext(() => {});
export const useAviso = () => useContext(Avisos);

export function ProveedorAvisos({ children }) {
  const [lista, setLista] = useState([]);
  const avisar = useCallback((texto, tipo = 'ok') => {
    const id = Math.random();
    setLista((l) => [...l, { id, texto, tipo }]);
    setTimeout(() => setLista((l) => l.filter((x) => x.id !== id)), tipo === 'error' ? 7000 : 4000);
  }, []);
  return (
    <Avisos.Provider value={avisar}>
      {children}
      <div className="avisos" role="status">
        {lista.map((a) => <div key={a.id} className={`toast ${a.tipo}`}>{a.texto}</div>)}
      </div>
    </Avisos.Provider>
  );
}

/** Ejecuta una acción contra la API mostrando el resultado. */
export function useAccion() {
  const avisar = useAviso();
  const [ocupado, setOcupado] = useState(false);
  const ejecutar = async (fn, exito) => {
    setOcupado(true);
    try {
      const r = await fn();
      if (exito) avisar(typeof exito === 'function' ? exito(r) : exito);
      return r === undefined ? true : r;
    } catch (e) {
      avisar(e.message, 'error');
      return undefined;
    } finally {
      setOcupado(false);
    }
  };
  return [ejecutar, ocupado];
}

export function Modal({ titulo, sub, icono, iconoTono, onCerrar, children, ancho }) {
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onCerrar();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onCerrar]);
  return (
    <div className="fondo-modal" onMouseDown={onCerrar}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={titulo} style={{ maxWidth: ancho || 560 }} onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-cab">
          <div className="con-icono">
            {icono && <span style={{ color: { mal: 'var(--mal)', aviso: 'var(--aviso)', ok: 'var(--ok)' }[iconoTono] || 'var(--primario)' }}><Icono n={icono} t={30} /></span>}
            <div><h3>{titulo}</h3>{sub && <div className="sub">{sub}</div>}</div>
          </div>
          <button className="boton fantasma" onClick={onCerrar} aria-label="Cerrar"><Icono n="cerrar" t={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

/**
 * Confirmación explícita para acciones con efecto permanente (patrón del diseño: cierre de periodo,
 * incobrable, rechazo). Si se pasa `palabra`, hay que escribirla para habilitar el botón.
 */
export function Confirmar({ titulo, sub, icono = 'alerta', tono = 'mal', children, textoBoton, palabra, motivo, onConfirmar, onCerrar, ocupado }) {
  const [escrito, setEscrito] = useState('');
  const [texto, setTexto] = useState('');
  const listo = (!palabra || escrito.trim().toUpperCase() === palabra) && (!motivo || texto.trim());
  return (
    <Modal titulo={titulo} sub={sub} icono={icono} iconoTono={tono} onCerrar={onCerrar}>
      {children}
      {motivo && (
        <Campo etiqueta={<>{motivo} <span className="req">*</span></>}>
          <textarea value={texto} onChange={(e) => setTexto(e.target.value)} autoFocus />
        </Campo>
      )}
      {palabra && (
        <Campo etiqueta={<>Escribe <b>{palabra}</b> para confirmar</>}>
          <input value={escrito} onChange={(e) => setEscrito(e.target.value)} autoFocus={!motivo} />
        </Campo>
      )}
      <div className="modal-pie repartido">
        <button className="boton contorno" onClick={onCerrar}>Cancelar</button>
        <button className={`boton ${tono === 'mal' ? 'peligro' : ''}`} disabled={!listo || ocupado} onClick={() => onConfirmar(texto)}>{textoBoton}</button>
      </div>
    </Modal>
  );
}

export function Cargando({ error, cargando }) {
  if (error) return <div className="error-caja">{error}</div>;
  if (cargando) return <p className="tenue">Cargando…</p>;
  return null;
}

export function Campo({ etiqueta: et, children, ayuda }) {
  return (
    <label className="campo">
      <span>{et}</span>
      {children}
      {ayuda && <small className="tenue">{ayuda}</small>}
    </label>
  );
}

export function Vacio({ children }) {
  return <p className="vacio">{children}</p>;
}

export const ROLES = { ESTANDAR: 'Usuario estándar', ADMINISTRADOR: 'Administrador', SUPERADMINISTRADOR: 'Superadministrador' };

export const iniciales = (nombre = '') => nombre.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
