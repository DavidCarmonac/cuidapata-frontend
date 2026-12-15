import { useEffect, useMemo, useState } from 'react';
import { listarUsuarios, crearUsuarioAdmin, alternarEstadoUsuario } from '../api/admin';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import Badge from '../components/Badge';
import Spinner from '../components/Spinner';
import { IconSearch, IconPlus, IconInfo, IconX, IconCheck } from '../components/Icons';

const ETIQUETAS_ROL = {
  admin: 'Administrador',
  dueno: 'Dueño',
  cuidador: 'Cuidador'
};

const FORM_VACIO = { nombreCompleto: '', correo: '', contrasena: '', distrito: 'Miraflores' };

function iniciales(nombre = '') {
  return nombre
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}

export default function Usuarios() {
  const { usuario: usuarioActual } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  const [busqueda, setBusqueda] = useState('');
  const [filtroRol, setFiltroRol] = useState('todos');

  const [modalAbierto, setModalAbierto] = useState(false);
  const [form, setForm] = useState(FORM_VACIO);
  const [errorForm, setErrorForm] = useState('');
  const [guardando, setGuardando] = useState(false);

  const [confirmacion, setConfirmacion] = useState(null);

  async function cargar() {
    setCargando(true);
    try {
      const data = await listarUsuarios();
      setUsuarios(data);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargar();
  }, []);

  const usuariosFiltrados = useMemo(() => {
    return usuarios.filter((u) => {
      const coincideTexto =
        !busqueda ||
        u.nombreCompleto.toLowerCase().includes(busqueda.toLowerCase()) ||
        u.correo.toLowerCase().includes(busqueda.toLowerCase());
      const coincideRol = filtroRol === 'todos' || u.rol === filtroRol;
      return coincideTexto && coincideRol;
    });
  }, [usuarios, busqueda, filtroRol]);

  function abrirModalCrear() {
    setForm(FORM_VACIO);
    setErrorForm('');
    setModalAbierto(true);
  }

  async function manejarCrear(e) {
    e.preventDefault();
    setErrorForm('');

    if (form.contrasena.length < 6) {
      setErrorForm('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setGuardando(true);
    try {
      await crearUsuarioAdmin(form);
      setModalAbierto(false);
      setExito('Administrador creado correctamente.');
      await cargar();
    } catch (err) {
      setErrorForm(err.message);
    } finally {
      setGuardando(false);
    }
  }

  async function confirmarToggle(u) {
    try {
      await alternarEstadoUsuario(u.id);
      setConfirmacion(null);
      setExito(`Se ${u.estaActivo ? 'desactivó' : 'activó'} a ${u.nombreCompleto}.`);
      await cargar();
    } catch (err) {
      setConfirmacion(null);
      setError(err.message);
    }
  }

  return (
    <div>
      {error && (
        <div className="alerta alerta-error">
          <IconX width={15} height={15} />
          <span>{error}</span>
        </div>
      )}
      {exito && (
        <div className="alerta alerta-exito">
          <IconCheck width={15} height={15} />
          <span>{exito}</span>
        </div>
      )}

      <div className="barra-superior-pagina">
        <div className="buscador">
          <div className="campo-con-icono">
            <IconSearch width={15} height={15} />
            <input
              placeholder="Buscar por nombre o correo..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
          <select className="select-simple" value={filtroRol} onChange={(e) => setFiltroRol(e.target.value)}>
            <option value="todos">Todos los roles</option>
            <option value="admin">Administradores</option>
            <option value="dueno">Dueños</option>
            <option value="cuidador">Cuidadores</option>
          </select>
        </div>
        <button className="btn btn-primario" onClick={abrirModalCrear}>
          <IconPlus width={15} height={15} />
          Nuevo administrador
        </button>
      </div>

      <div className="tarjeta" style={{ marginBottom: 16 }}>
        <p className="texto-ayuda-limitaciones">
          <IconInfo width={16} height={16} />
          <span>
            La API de CuidaPata permite <strong>crear</strong> y <strong>activar/desactivar</strong> cuentas desde
            este panel. No expone un endpoint para editar datos (nombre, correo) ni para eliminar definitivamente
            un usuario, así que esas acciones no están disponibles aquí.
          </span>
        </p>
      </div>

      <div className="tarjeta">
        {cargando ? (
          <Spinner oscuro texto="Cargando usuarios..." />
        ) : (
          <div className="tabla-wrap">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Correo</th>
                  <th>Rol</th>
                  <th>Distrito</th>
                  <th>Estado</th>
                  <th>Registrado</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {usuariosFiltrados.length === 0 && (
                  <tr className="fila-vacia">
                    <td colSpan={7}>No se encontraron usuarios con esos filtros.</td>
                  </tr>
                )}
                {usuariosFiltrados.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="nombre-con-avatar">
                        {/* Placeholder: reemplazar por <img src={u.fotoUrl}> cuando la API exponga foto de perfil */}
                        <div className="avatar-foto">{iniciales(u.nombreCompleto)}</div>
                        <span style={{ fontWeight: 700 }}>{u.nombreCompleto}</span>
                      </div>
                    </td>
                    <td style={{ opacity: 0.85 }}>{u.correo}</td>
                    <td>
                      <Badge tipo="neutra">{ETIQUETAS_ROL[u.rol] || u.rol}</Badge>
                    </td>
                    <td style={{ opacity: 0.85 }}>{u.distrito}</td>
                    <td>
                      <Badge tipo={u.estaActivo ? 'exito' : 'alerta'}>
                        {u.estaActivo ? 'Activo' : 'Suspendido'}
                      </Badge>
                    </td>
                    <td style={{ opacity: 0.6, fontSize: '0.85rem' }}>
                      {u.fechaCreacion ? new Date(u.fechaCreacion).toLocaleDateString('es-PE') : '—'}
                    </td>
                    <td>
                      <button
                        className={`btn btn-pequeno ${u.estaActivo ? 'btn-peligro' : 'btn-menta'}`}
                        disabled={u.id === usuarioActual.id}
                        title={u.id === usuarioActual.id ? 'No puedes desactivar tu propia cuenta' : ''}
                        onClick={() => setConfirmacion(u)}
                      >
                        {u.estaActivo ? 'Desactivar' : 'Activar'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalAbierto && (
        <Modal titulo="Nuevo administrador" onCerrar={() => setModalAbierto(false)}>
          {errorForm && (
            <div className="alerta alerta-error">
              <IconX width={15} height={15} />
              <span>{errorForm}</span>
            </div>
          )}
          <form onSubmit={manejarCrear}>
            <div className="campo">
              <label>Nombre completo</label>
              <input
                value={form.nombreCompleto}
                onChange={(e) => setForm({ ...form, nombreCompleto: e.target.value })}
                required
              />
            </div>
            <div className="campo">
              <label>Correo</label>
              <input
                type="email"
                value={form.correo}
                onChange={(e) => setForm({ ...form, correo: e.target.value })}
                required
              />
            </div>
            <div className="campo">
              <label>Contraseña</label>
              <input
                type="password"
                value={form.contrasena}
                onChange={(e) => setForm({ ...form, contrasena: e.target.value })}
                required
              />
              <span className="campo-ayuda">Mínimo 6 caracteres. Se crea también en Firebase Authentication.</span>
            </div>
            <div className="campo">
              <label>Distrito</label>
              <input value={form.distrito} onChange={(e) => setForm({ ...form, distrito: e.target.value })} />
            </div>
            <button
              className="btn btn-primario"
              type="submit"
              disabled={guardando}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              {guardando ? <span className="spinner" /> : 'Crear administrador'}
            </button>
          </form>
        </Modal>
      )}

      {confirmacion && (
        <ConfirmDialog
          titulo={confirmacion.estaActivo ? 'Desactivar usuario' : 'Activar usuario'}
          mensaje={`¿Seguro que quieres ${confirmacion.estaActivo ? 'desactivar' : 'activar'} a "${confirmacion.nombreCompleto}"?`}
          textoConfirmar={confirmacion.estaActivo ? 'Desactivar' : 'Activar'}
          peligro={confirmacion.estaActivo}
          onCerrar={() => setConfirmacion(null)}
          onConfirmar={() => confirmarToggle(confirmacion)}
        />
      )}
    </div>
  );
}
