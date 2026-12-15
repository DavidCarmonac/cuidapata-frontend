import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { IconHome, IconUsers, IconPaw, IconBell, IconLogout, IconSun, IconMoon } from './Icons';

const PESTANAS = [
  { to: '/', icono: IconHome, texto: 'Inicio', fin: true },
  { to: '/usuarios', icono: IconUsers, texto: 'Usuarios' },
  { to: '/mascotas', icono: IconPaw, texto: 'Mascotas' },
  { to: '/servicios', icono: IconBell, texto: 'Servicios' }
];

function iniciales(nombre = '') {
  return nombre
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}

export default function AppHeader() {
  const { usuario, logout } = useAuth();
  const { esOscuro, alternar } = useTheme();

  return (
    <header className="app-header">
      <div className="app-header-fila">
        <div className="marca">
          <div className="marca-icono">
            <IconPaw width={18} height={18} />
          </div>
          <div className="marca-texto">
            <strong>CuidaPata</strong>
            <span>Panel de administración</span>
          </div>
        </div>

        <div className="header-acciones">
          <div className="cuenta-resumen">
            <div className="cuenta-texto">
              <div className="nombre">{usuario?.nombreCompleto}</div>
              <div className="correo">{usuario?.correo}</div>
            </div>
            <div className="avatar-iniciales">{iniciales(usuario?.nombreCompleto)}</div>
          </div>

          <button
            className="boton-icono"
            onClick={alternar}
            title={esOscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            aria-label="Cambiar tema"
          >
            {esOscuro ? <IconSun /> : <IconMoon />}
          </button>

          <button className="boton-salir" onClick={logout}>
            <IconLogout width={15} height={15} />
            Salir
          </button>
        </div>
      </div>

      <nav className="tabs-nav">
        <div className="tabs-pista">
          {PESTANAS.map(({ to, icono: Icono, texto, fin }) => (
            <NavLink
              key={to}
              to={to}
              end={fin}
              className={({ isActive }) => `tab-item${isActive ? ' activo' : ''}`}
            >
              <Icono width={15} height={15} />
              {texto}
            </NavLink>
          ))}
        </div>
      </nav>
    </header>
  );
}
