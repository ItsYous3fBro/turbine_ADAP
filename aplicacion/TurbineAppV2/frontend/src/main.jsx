import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Routes, Route, NavLink, Navigate, useLocation } from 'react-router-dom';
import './estilos.css';
import logo from './assets/logo.png';
import { api } from './api';
import { Sesion, ProveedorAvisos, useCarga, Icono, iniciales } from './componentes';
import Login from './paginas/Login';
import Inicio from './paginas/Inicio';
import { Clientes, ClienteFicha } from './paginas/Clientes';
import { Facturas, FacturaFicha, FacturaEditor, VistaPrevia, Rectificar } from './paginas/Facturas';
import Aprobaciones from './paginas/Aprobaciones';
import Cobros from './paginas/Cobros';
import { Incidencias, IncidenciaDetalle } from './paginas/Incidencias';
import Correo from './paginas/Correo';
import Procesos from './paginas/Procesos';
import Dashboard from './paginas/Dashboard';
import Auditoria from './paginas/Auditoria';
import Notificaciones from './paginas/Notificaciones';
import Perfil from './paginas/Perfil';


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
  const salir = () => api.post('/auth/logout').finally(() => setUsuario(null));

  return (
    <Sesion.Provider value={{ usuario, admin, salir }}>
      <HashRouter>
        <div className="app">
          <Rail admin={admin} usuario={usuario} />
          <div className="principal">
            <main className="contenido">
              <Arriba />
              <Routes>
                <Route path="/" element={<Inicio />} />
                <Route path="/clientes" element={<Clientes />} />
                <Route path="/clientes/:id" element={<ClienteFicha />} />
                <Route path="/facturas" element={<Facturas />} />
                <Route path="/facturas/nueva" element={<FacturaEditor />} />
                <Route path="/facturas/:id" element={<FacturaFicha />} />
                <Route path="/facturas/:id/editar" element={<FacturaEditor />} />
                <Route path="/facturas/:id/vista-previa" element={<VistaPrevia />} />
                {admin && <Route path="/facturas/:id/rectificar" element={<Rectificar />} />}
                <Route path="/aprobaciones" element={<Aprobaciones />} />
                <Route path="/incidencias" element={<Incidencias />} />
                <Route path="/incidencias/:id" element={<IncidenciaDetalle />} />
                <Route path="/notificaciones" element={<Notificaciones />} />
                <Route path="/correo" element={<Correo />} />
                <Route path="/perfil" element={<Perfil />} />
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

/** Vuelve arriba al cambiar de pantalla. */
function Arriba() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

/** Barra lateral de iconos del diseño, con globo de texto al pasar el ratón y contadores. */
function Rail({ admin, usuario }) {
  const notif = useCarga(() => api.get('/notificaciones'), []);
  const aprob = useCarga(() => api.get('/aprobaciones'), []);
  const { pathname } = useLocation();
  useEffect(() => {
    const t = setInterval(() => { notif.recargar(); aprob.recargar(); }, 20000);
    return () => clearInterval(t);
  }, [notif.recargar, aprob.recargar]);
  useEffect(() => { notif.recargar(); aprob.recargar(); }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  const n = notif.datos?.noLeidas || 0;
  const p = (aprob.datos?.pendientes || []).filter((s) => s.creadaPor.id !== usuario.id).length;
  const enlace = (to, icono, texto, contador) => (
    <NavLink to={to} end={to === '/'} className={({ isActive }) => `rail-enlace ${isActive ? 'activa' : ''}`} aria-label={texto}>
      <Icono n={icono} t={21} />
      {contador > 0 && <span className="burbuja">{contador}</span>}
      <span className="globo">{texto}</span>
    </NavLink>
  );
  return (
    <aside className="rail">
      <div className="logo"><img src={logo} alt="TurbineH" /></div>
      <nav>
        {enlace('/', 'inicio', 'Inicio')}
        {enlace('/clientes', 'clientes', 'Clientes')}
        {enlace('/facturas', 'facturas', 'Facturas')}
        {enlace('/aprobaciones', 'aprobaciones', 'Aprobaciones', admin ? p : 0)}
        {enlace('/incidencias', 'incidencias', 'Incidencias')}
        {enlace('/correo', 'correo', 'Correo enviado')}
        {admin && <div className="sep" />}
        {admin && enlace('/cobros', 'cobros', 'Cobros y conciliación')}
        {admin && enlace('/dashboard', 'dashboard', 'Dashboard financiero')}
        {admin && enlace('/procesos', 'procesos', 'Procesos y periodos')}
        {admin && enlace('/auditoria', 'auditoria', 'Auditoría')}
      </nav>
      <div className="abajo">
        {enlace('/notificaciones', 'campana', 'Notificaciones', n)}
        <NavLink to="/perfil" className="avatar" title={`${usuario.nombre} · Mi perfil`}>{iniciales(usuario.nombre)}</NavLink>
      </div>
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
