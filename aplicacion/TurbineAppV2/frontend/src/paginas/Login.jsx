import { useState } from 'react';
import { api } from '../api';
import logo from '../assets/logo.png';
import { Icono } from '../componentes';

// Accesos rápidos de la demo (en el diseño, la pantalla 02.4 «Elección de rol»)
const DEMO = [
  ['laura@turbine.local', 'Usuario estándar', 'Laura'],
  ['admin@turbine.local', 'Administrador', 'Marta'],
  ['super@turbine.local', 'Superadministrador', 'Ana'],
];

/** Pantallas 01 y 02 del diseño: portada con el lema y acceso de empleados en la misma vista. */
export default function Login({ onEntrar }) {
  const [email, setEmail] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [ver, setVer] = useState(false);
  const [error, setError] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  const entrar = async (e, mail = email, pass = contrasena) => {
    e?.preventDefault();
    setOcupado(true);
    setError(null);
    try {
      onEntrar(await api.post('/auth/login', { email: mail, contrasena: pass }));
    } catch (err) {
      setError(err.message);
    } finally {
      setOcupado(false);
    }
  };

  return (
    <div className="acceso">
      <header className="acceso-cab">
        <div className="marca"><img src={logo} alt="" /> TurbineH · Gestor de facturas</div>
      </header>
      <div className="acceso-cuerpo">
        <section className="lema">
          <h1>Automatiza lo repetitivo.<span>Controla lo importante.</span></h1>
          <p>Genera facturas recurrentes, envía recordatorios de cobro y sigue a cada cliente desde un único panel. Accede con tu cuenta corporativa.</p>
          <div className="ventajas">
            <div><b>Facturas automáticas</b><small>Se generan solas cada mes, sin duplicados.</small></div>
            <div><b>Recordatorios de cobro</b><small>Avisos según el plazo, con pausa si hay una incidencia.</small></div>
            <div><b>Permisos por rol y registro</b><small>Cada empleado ve lo que su rol permite y todo queda auditado.</small></div>
          </div>
        </section>

        <form className="panel-acceso" onSubmit={entrar}>
          <h2>Iniciar sesión</h2>
          <p className="sub">Acceso de empleados de TurbineH</p>
          {error && <div className="caja mal"><Icono n="error" t={18} /><div><span className="titulo-caja">Error</span>{error}</div></div>}
          <label className="campo"><span>Correo corporativo</span>
            <input type="email" placeholder="nombre@turbine.local" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus required />
          </label>
          <label className="campo"><span>Contraseña</span>
            <div style={{ position: 'relative' }}>
              <input type={ver ? 'text' : 'password'} value={contrasena} onChange={(e) => setContrasena(e.target.value)} required style={{ paddingRight: 84 }} />
              <button type="button" className="boton fantasma peq" style={{ position: 'absolute', right: 4, top: 4 }} onClick={() => setVer(!ver)}>
                <Icono n="ojo" t={15} /> {ver ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
          </label>
          <button className="boton ancho" disabled={ocupado}>Iniciar sesión</button>
          <button type="button" className="boton contorno ancho" style={{ marginTop: 10 }} disabled
            title="Fuera del alcance de la demo (necesita el inquilino de Microsoft Entra ID)">Acceder con Microsoft</button>

          <div className="separador">Usuarios de la demo · contraseña <code>turbine123</code></div>
          <div className="perfiles">
            {DEMO.map(([m, rol, nombre]) => (
              <button type="button" key={m} onClick={() => entrar(null, m, 'turbine123')} disabled={ocupado}>
                <b>{rol}</b><small>{nombre}</small>
              </button>
            ))}
          </div>
        </form>
      </div>
    </div>
  );
}
