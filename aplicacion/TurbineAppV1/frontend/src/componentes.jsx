import { useEffect, useState, useCallback, createContext, useContext } from 'react';

export const Sesion = createContext(null);
export const useSesion = () => useContext(Sesion);

const ETIQUETAS = {
  BORRADOR: 'Borrador', PENDIENTE_APROBACION: 'Pendiente de aprobación', APROBADA: 'Aprobada', EMITIDA: 'Emitida',
  ENVIADA: 'Enviada', NO_NOTIFICADA: 'No notificada', VENCIDA: 'Vencida', PAGADA: 'Pagada', RECTIFICADA: 'Rectificada',
  ANULADA: 'Anulada', ACTIVO: 'Activo', INCOMPLETO: 'Incompleto', BAJA_PENDIENTE: 'Baja pendiente', DADO_DE_BAJA: 'Dado de baja',
  ACTIVA: 'Activa', PAUSADA: 'Pausada', CANCELADA: 'Cancelada', PROGRAMADA: 'Programada', PENDIENTE: 'Pendiente',
  RECHAZADA: 'Rechazada', VINCULADO: 'Vinculado', EN_REVISION: 'En revisión', NO_IDENTIFICADO: 'Sin identificar',
  VIGENTE: 'Vigente', REVERTIDA: 'Revertida', ABIERTA: 'Abierta', CERRADA: 'Cerrada', ABIERTO: 'Abierto', CERRADO: 'Cerrado',
  ENTREGADO: 'Entregado', PUNTUAL: 'Puntual', RECURRENTE: 'Recurrente', PRORRATEO: 'Prorrateo',
};
const TONOS = {
  PAGADA: 'ok', ENVIADA: 'info', EMITIDA: 'info', VINCULADO: 'ok', ACTIVO: 'ok', ACTIVA: 'ok', APROBADA: 'ok', VIGENTE: 'ok',
  ENTREGADO: 'ok', CERRADA: 'gris', CERRADO: 'gris', VENCIDA: 'mal', NO_NOTIFICADA: 'mal', RECHAZADA: 'mal', NO_IDENTIFICADO: 'mal',
  ANULADA: 'gris', RECTIFICADA: 'gris', DADO_DE_BAJA: 'gris', CANCELADA: 'gris', REVERTIDA: 'gris',
  PENDIENTE_APROBACION: 'aviso', PENDIENTE: 'aviso', EN_REVISION: 'aviso', BAJA_PENDIENTE: 'aviso', INCOMPLETO: 'aviso',
  PAUSADA: 'aviso', ABIERTA: 'aviso', BORRADOR: 'gris',
};
export const etiqueta = (e) => ETIQUETAS[e] || e;

export function Estado({ valor }) {
  if (!valor) return null;
  const tono = valor.startsWith('FALLIDO') ? 'mal' : TONOS[valor] || 'gris';
  return <span className={`estado ${tono}`}>{valor.startsWith('FALLIDO') ? 'Fallido' : etiqueta(valor)}</span>;
}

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
      <div className="avisos">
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
      return r;
    } catch (e) {
      avisar(e.message, 'error');
      return undefined;
    } finally {
      setOcupado(false);
    }
  };
  return [ejecutar, ocupado];
}

export function Modal({ titulo, onCerrar, children, ancho }) {
  return (
    <div className="fondo-modal" onMouseDown={onCerrar}>
      <div className="modal" style={{ maxWidth: ancho || 560 }} onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-cab">
          <h3>{titulo}</h3>
          <button className="boton fantasma" onClick={onCerrar}>✕</button>
        </div>
        {children}
      </div>
    </div>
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
