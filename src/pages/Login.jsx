import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { IconPaw, IconX } from '../components/Icons';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const ubicacion = useLocation();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  async function manejarSubmit(e) {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      await login(correo, contrasena);
      const destino = ubicacion.state?.desde?.pathname || '/';
      navigate(destino, { replace: true });
    } catch (err) {
      setError(err.message || 'No se pudo iniciar sesión');
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="login-shell">
      <div className="tarjeta login-caja">
        <div className="marca-login">
          <div className="marca-icono">
            <IconPaw width={19} height={19} />
          </div>
          <div>
            <h1>CuidaPata Admin</h1>
            <span>Inicia sesión con tu cuenta de administrador</span>
          </div>
        </div>

        {error && (
          <div className="alerta alerta-error">
            <IconX width={15} height={15} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={manejarSubmit}>
          <div className="campo">
            <label htmlFor="correo">Correo</label>
            <input
              id="correo"
              type="email"
              autoComplete="username"
              placeholder="admin@cuidapata.com"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              required
            />
          </div>
          <div className="campo">
            <label htmlFor="contrasena">Contraseña</label>
            <input
              id="contrasena"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              required
            />
          </div>
          <button className="btn btn-primario" type="submit" disabled={cargando} style={{ width: '100%', justifyContent: 'center' }}>
            {cargando ? <span className="spinner" /> : 'Iniciar sesión'}
          </button>
        </form>
      </div>
    </div>
  );
}
