import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, haceCuanto } from '../api';
import { useCarga, useAccion, Cabecera, Pestanas, Cargando, Vacio, Icono } from '../componentes';

// Tipo de aviso → título, color del borde e icono (pantalla 31 del diseño)
const TIPOS = {
  REBOTE_ENVIO: ['Rebote de envío', 'mal', 'correo'],
  APROBACION_PENDIENTE: ['Aprobación solicitada', 'aviso', 'aprobaciones'],
  APROBACION_ACEPTADA: ['Aprobación concedida', 'ok', 'correcto'],
  APROBACION_RECHAZADA: ['Aprobación rechazada', 'mal', 'error'],
  COBRO_RECIBIDO: ['Cobro recibido', 'ok', 'cobros'],
  COBRO_EN_REVISION: ['Cobro en revisión', 'aviso', 'cobros'],
  COBRO_SIN_IDENTIFICAR: ['Cobro no identificado', 'mal', 'cobros'],
  BAJA_PENDIENTE: ['Baja pendiente', 'info', 'clientes'],
  BAJA_COMPLETABLE: ['Baja lista para completar', 'ok', 'clientes'],
  INCIDENCIA: ['Incidencia asignada', 'aviso', 'incidencias'],
};
export const infoAviso = (tipo) => {
  const [titulo, tono, icono] = TIPOS[tipo] || [tipo.replaceAll('_', ' ').toLowerCase(), 'info', 'campana'];
  return { titulo: titulo.charAt(0).toUpperCase() + titulo.slice(1), tono, icono };
};

/** Enlace principal de un aviso, según a qué apunta. */
export function enlaceAviso(n) {
  if (n.tipo === 'APROBACION_PENDIENTE') return ['/aprobaciones', 'Ver aprobación'];
  if (n.incidenciaId) return [`/incidencias/${n.incidenciaId}`, 'Ver incidencia'];
  if (n.tipo.startsWith('COBRO')) return n.facturaId ? [`/facturas/${n.facturaId}`, 'Ver factura'] : ['/cobros', 'Ver cobros'];
  if (n.facturaId) return [`/facturas/${n.facturaId}`, 'Ver factura'];
  if (n.clienteId) return [`/clientes/${n.clienteId}`, 'Ver cliente'];
  return null;
}

/** CU-31 · Bandeja de avisos internos: leídos y atendidos. */
export default function Notificaciones() {
  const lista = useCarga(() => api.get('/notificaciones'), []);
  const [filtro, setFiltro] = useState('TODAS');
  const [ejecutar, ocupado] = useAccion();
  const todas = lista.datos?.lista || [];
  const visibles = todas.filter((n) => filtro === 'TODAS' || (filtro === 'NO_LEIDAS' ? !n.leida : !n.atendida));
  const marcar = (n, que) => ejecutar(() => api.post(`/notificaciones/${n.id}/${que}`)).then(lista.recargar);

  return (
    <>
      <Cabecera migas={[['Inicio', '/']]} titulo="Notificaciones" subtitulo="Avisos internos: envíos, aprobaciones, cobros, incidencias y bajas">
        <button className="boton" disabled={ocupado || !todas.some((n) => !n.leida)}
          onClick={() => ejecutar(() => api.post('/notificaciones/leidas'), 'Todas marcadas como leídas').then(lista.recargar)}>Marcar todas como leídas</button>
      </Cabecera>
      <Pestanas valor={filtro} onCambio={setFiltro} opciones={[
        ['TODAS', 'Todas'],
        ['NO_LEIDAS', `No leídas (${todas.filter((n) => !n.leida).length})`],
        ['PENDIENTES', `Pendientes de atender (${todas.filter((n) => !n.atendida).length})`],
      ]} />
      <Cargando {...lista} />
      {lista.datos && visibles.length === 0 && <div className="tarjeta"><Vacio>No hay avisos en esta vista.</Vacio></div>}
      {visibles.map((n) => {
        const t = infoAviso(n.tipo);
        const e = enlaceAviso(n);
        return (
          <div key={n.id} className={`aviso-fila ${t.tono} ${n.leida ? 'leida' : ''}`}>
            <div className="cuerpo">
              <h4>{t.titulo} {n.atendida && <span className="etiqueta">atendida</span>}</h4>
              <p>{n.mensaje} · {haceCuanto(n.fecha)}</p>
            </div>
            {e && <Link className="boton sec peq" to={e[0]}>{e[1]} <Icono n="flecha" t={14} /></Link>}
            {!n.leida && <button className="boton sec peq" disabled={ocupado} onClick={() => marcar(n, 'leida')}>Marcar leída</button>}
            {!n.atendida && <button className="boton peq" disabled={ocupado} onClick={() => marcar(n, 'atendida')}>Marcar atendida</button>}
          </div>
        );
      })}
    </>
  );
}
