import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import './estilos.css';
import { api } from './api';
import { Sesion, ProveedorAvisos, useCarga } from './componentes';
import Login from './paginas/Login';
import Inicio from './paginas/Inicio';
import { Clientes, ClienteFicha } from './paginas/Clientes';
import { Facturas, FacturaFicha, FacturaEditor } from './paginas/Facturas';
import Aprobaciones from './paginas/Aprobaciones';
import Cobros from './paginas/Cobros';
import Incidencias from './paginas/Incidencias';
import Correo from './paginas/Correo';
import Procesos from './paginas/Procesos';
import Dashboard from './paginas/Dashboard';
import Auditoria from './paginas/Auditoria';

const ROLES = { ESTANDAR: 'Usuario estándar', ADMINISTRADOR: 'Administrador', SUPERADMINISTRADOR: 'Superadministrador' };

function Aplicacion() {
  const [usuario, setUsuario] = useState(undefined);

  useEffect(() => {
    api.get('/auth/yo').then(setUsuario).catch(() => setUsuario(null));
    const caducada = () => setUsuario(null);
    window.addEventListener('sesion-caducada', caducada);
    return () => window.removeEventListener('sesion-caducada', caducada);
  }, []);

  if (usuario === undefined) return null;
  if (!usuario) return <Login onEntrar={setUsuario} />;
  const admin = usuario.rol !== 'ESTANDAR';

  return (
    <Sesion.Provider value={{ usuario, admin }}>
      <HashRouter>
        <div className="app">
          <Lateral admin={admin} />
          <div className="principal">
            <div className="barra">
              <div>
                <strong>{usuario.nombre}</strong> <span className="rol">· {ROLES[usuario.rol]}</span>
              </div>
              <button className="boton sec peq" onClick={() => api.post('/auth/logout').finally(() => setUsuario(null))}>
                Cerrar sesión
              </button>
            </div>
            <main className="contenido">
              <Routes>
                <Route path="/" element={<Inicio />} />
                <Route path="/clientes" element={<Clientes />} />
                <Route path="/clientes/:id" element={<ClienteFicha />} />
                <Route path="/facturas" element={<Facturas />} />
                <Route path="/facturas/nueva" element={<FacturaEditor />} />
                <Route path="/facturas/:id" element={<FacturaFicha />} />
                <Route path="/facturas/:id/editar" element={<FacturaEditor />} />
                <Route path="/aprobaciones" element={<Aprobaciones />} />
                <Route path="/incidencias" element={<Incidencias />} />
                <Route path="/correo" element={<Correo />} />
                {admin && <Route path="/cobros" element={<Cobros />} />}
                {admin && <Route path="/procesos" element={<Procesos />} />}
                {admin && <Route path="/dashboard" element={<Dashboard />} />}
                {admin && <Route path="/auditoria" element={<Auditoria />} />}
                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
            </main>
          </div>
        </div>
      </HashRouter>
    </Sesion.Provider>
  );
}

function Lateral({ admin }) {
  const notif = useCarga(() => api.get('/notificaciones'), []);
  const aprob = useCarga(() => api.get('/aprobaciones'), []);
  useEffect(() => {
    const t = setInterval(() => { notif.recargar(); aprob.recargar(); }, 20000);
    return () => clearInterval(t);
  }, [notif.recargar, aprob.recargar]);
  const n = notif.datos?.noLeidas || 0;
  const p = aprob.datos?.pendientes?.length || 0;
  const enlace = (to, texto, contador) => (
    <NavLink to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'activa' : '')}>
      <span>{texto}</span>
      {contador > 0 && <span className="contador">{contador}</span>}
    </NavLink>
  );
  return (
    <aside className="lateral">
      <div className="marca">Turbine <span>·</span> Facturas</div>
      <nav>
        {enlace('/', 'Inicio', n)}
        <div className="seccion">Trabajo diario</div>
        {enlace('/clientes', 'Clientes')}
        {enlace('/facturas', 'Facturas')}
        {enlace('/aprobaciones', 'Aprobaciones', p)}
        {enlace('/incidencias', 'Incidencias')}
        {enlace('/correo', 'Correo enviado')}
        {admin && <div className="seccion">Administración</div>}
        {admin && enlace('/cobros', 'Cobros')}
        {admin && enlace('/dashboard', 'Dashboard')}
        {admin && enlace('/procesos', 'Procesos')}
        {admin && enlace('/auditoria', 'Auditoría')}
      </nav>
      <div className="pie">Demo · Grupo Ramón Llull · UMA</div>
    </aside>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ProveedorAvisos>
      <Aplicacion />
    </ProveedorAvisos>
  </StrictMode>
);
