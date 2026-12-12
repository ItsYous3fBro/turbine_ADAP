import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, fechaHora } from '../api';
import { useCarga, Estado, Cargando, Vacio, Cabecera, Pestanas } from '../componentes';

const TIPOS = { FACTURA: 'Factura', RECORDATORIO: 'Recordatorio', INFORME: 'Informe' };

/** Bandeja de salida del proveedor de correo SIMULADO (tabla envio): nada sale a internet. */
export default function Correo() {
  const lista = useCarga(() => api.get('/envios'), []);
  const [tipo, setTipo] = useState('');
  const todos = lista.datos || [];
  const visibles = todos.filter((e) => !tipo || e.tipo === tipo);
  return (
    <>
      <Cabecera migas={[['Inicio', '/']]} titulo="Correo enviado" subtitulo="CU-20 envío de facturas y CU-27 recordatorios · proveedor de correo simulado" />
      <Pestanas valor={tipo} onCambio={setTipo} opciones={[['', 'Todos', todos.length], ['FACTURA', 'Facturas', todos.filter((e) => e.tipo === 'FACTURA').length],
        ['RECORDATORIO', 'Recordatorios', todos.filter((e) => e.tipo === 'RECORDATORIO').length]]} />
      <div className="tarjeta">
        <Cargando {...lista} />
        {lista.datos && visibles.length === 0 && <Vacio>Todavía no se ha enviado nada.</Vacio>}
        {visibles.map((e) => (
          <details key={e.id} className="item" style={{ display: 'block' }}>
            <summary style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <span style={{ flex: 1 }}>
                <b>{TIPOS[e.tipo] || e.tipo}</b> {e.facturaId && <Link to={`/facturas/${e.facturaId}`} onClick={(x) => x.stopPropagation()}>{e.facturaNumero}</Link>} → {e.destinatarios}
                <small className="tenue" style={{ display: 'block' }}>{e.cliente} · {fechaHora(e.fecha)}</small>
              </span>
              <Estado valor={e.resultado} />
            </summary>
            <pre className="correo">{e.contenido}</pre>
            {e.idProveedor && <small className="tenue">Id del proveedor: {e.idProveedor}</small>}
          </details>
        ))}
      </div>
    </>
  );
}
