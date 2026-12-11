import { Link } from 'react-router-dom';
import { api, fechaHora } from '../api';
import { useCarga, Estado, Cargando, Vacio } from '../componentes';

/** Bandeja de salida del proveedor de correo SIMULADO (tabla envio). */
export default function Correo() {
  const lista = useCarga(() => api.get('/envios'), []);
  return (
    <>
      <div className="cabecera"><div><h1>Correo enviado</h1><p className="subtitulo">CU-20 Enviar factura · CU-27 Recordatorios · proveedor de correo simulado: nada sale a internet</p></div></div>
      <div className="tarjeta">
        <Cargando {...lista} />
        {lista.datos?.length === 0 && <Vacio>Todavía no se ha enviado nada.</Vacio>}
        {lista.datos?.map((e) => (
          <details key={e.id} style={{ padding: '8px 0', borderBottom: '1px solid #eee9df' }}>
            <summary>
              <strong>{e.tipo === 'FACTURA' ? 'Factura' : e.tipo === 'RECORDATORIO' ? 'Recordatorio' : 'Informe'}</strong>{' '}
              {e.facturaId && <Link to={`/facturas/${e.facturaId}`}>{e.facturaNumero}</Link>} → {e.destinatarios}{' '}
              <span className="tenue">· {e.cliente} · {fechaHora(e.fecha)}</span> <Estado valor={e.resultado} />
            </summary>
            <pre className="correo">{e.contenido}</pre>
            {e.idProveedor && <small className="tenue">Id del proveedor: {e.idProveedor}</small>}
          </details>
        ))}
      </div>
    </>
  );
}
