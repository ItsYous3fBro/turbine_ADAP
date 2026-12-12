import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSesion, Cabecera, TarjetaCab, Icono, Modal, iniciales, ROLES } from '../componentes';

/** Pantallas 07 y 07.1 · Mi perfil y confirmación de cierre de sesión. */
export default function Perfil() {
  const { usuario, admin, salir } = useSesion();
  const [cerrar, setCerrar] = useState(false);
  return (
    <>
      <Cabecera migas={[['Mi perfil']]} titulo="Mi perfil" subtitulo="Información y seguridad de tu cuenta" />
      <div className="rejilla-mitad">
        <div className="tarjeta">
          <div style={{ display: 'flex', gap: 22, alignItems: 'center', marginBottom: 20 }}>
            <div className="avatar grande">{iniciales(usuario.nombre)}</div>
            <div>
              <h2 style={{ fontSize: 24, fontWeight: 500 }}>{usuario.nombre}</h2>
              <p className="tenue">{usuario.email}</p>
              <span className="estado violeta" style={{ marginTop: 8 }}>{ROLES[usuario.rol]}</span>
            </div>
          </div>
          <TarjetaCab icono="usuario" titulo="Información personal" />
          <dl className="datos">
            <dt>Nombre</dt><dd>{usuario.nombre}</dd>
            <dt>Correo corporativo</dt><dd>{usuario.email}</dd>
            <dt>Estado de la cuenta</dt><dd>{usuario.estado === 'ACTIVA' ? 'Activa' : usuario.estado}</dd>
            <dt>Permisos</dt><dd>{admin ? 'Todos los clientes; aprobaciones, cobros, procesos y auditoría' : 'Solo los clientes que tienes asignados o delegados'}</dd>
          </dl>
        </div>
        <div className="tarjeta">
          <TarjetaCab icono="candado" titulo="Seguridad de la cuenta" />
          <div className="item">
            <Icono n="reloj" t={20} />
            <div className="cuerpo">Sesión<small>Caduca tras 30 minutos de inactividad (NFR5)</small></div>
            <button className="boton" onClick={() => setCerrar(true)}><Icono n="salir" t={15} /> Cerrar sesión</button>
          </div>
          <div className="item">
            <Icono n="auditoria" t={20} />
            <div className="cuerpo">Bloqueo por intentos<small>Tras 5 intentos fallidos la cuenta se bloquea temporalmente</small></div>
          </div>
          <div className="item">
            <Icono n="campana" t={20} />
            <div className="cuerpo">Notificaciones<small>Avisos internos de envíos, aprobaciones, cobros e incidencias</small></div>
            <Link to="/notificaciones" className="boton contorno peq">Abrir</Link>
          </div>
        </div>
      </div>
      {cerrar && (
        <Modal titulo="¿Cerrar sesión?" icono="salir" onCerrar={() => setCerrar(false)} ancho={440}>
          <p className="tenue" style={{ marginBottom: 18 }}>Se cerrará tu sesión actual y tendrás que iniciar sesión de nuevo para acceder a tu cuenta.</p>
          <div className="modal-pie repartido">
            <button className="boton contorno" onClick={() => setCerrar(false)}>Cancelar</button>
            <button className="boton" onClick={salir}>Cerrar sesión</button>
          </div>
        </Modal>
      )}
    </>
  );
}
