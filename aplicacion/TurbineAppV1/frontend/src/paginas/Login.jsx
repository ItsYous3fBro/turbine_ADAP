import { useState } from 'react';
import { api } from '../api';

const DEMO = [
  ['laura@turbine.local', 'Laura (estándar)'],
  ['admin@turbine.local', 'Marta (admin)'],
  ['super@turbine.local', 'Ana (superadmin)'],
];

export default function Login({ onEntrar }) {
  const [email, setEmail] = useState('');
  const [contrasena, setContrasena] = useState('');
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
    <div className="login">
      <form className="caja" onSubmit={entrar}>
        <h1>Gestor de facturas</h1>
        <p className="tenue" style={{ marginBottom: 18 }}>Turbine · acceso de empleados</p>
        {error && <div className="error-caja">{error}</div>}
        <label className="campo"><span>Correo corporativo</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus required />
        </label>
        <label className="campo"><span>Contraseña</span>
          <input type="password" value={contrasena} onChange={(e) => setContrasena(e.target.value)} required />
        </label>
        <button className="boton naranja" style={{ width: '100%' }} disabled={ocupado}>Iniciar sesión</button>
        <div className="demo">
          Usuarios de la demo (contraseña <code>turbine123</code>):<br />
          {DEMO.map(([m, n]) => (
            <button type="button" key={m} className="boton sec peq" onClick={() => entrar(null, m, 'turbine123')}>{n}</button>
          ))}
        </div>
      </form>
    </div>
  );
}
