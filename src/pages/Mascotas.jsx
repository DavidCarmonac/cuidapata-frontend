import { useEffect, useMemo, useState } from 'react';
import {
  listarMascotas,
  crearMascota,
  actualizarMascota,
  moverAPapelera,
  restaurarMascota,
  eliminarDefinitivo
} from '../api/pets';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import Badge from '../components/Badge';
import Spinner from '../components/Spinner';
import { IconPaw, IconTrash, IconRestore, IconPlus, IconInfo, IconEdit, IconX, IconCheck, IconSearch } from '../components/Icons';

const TAMANOS = [
  { valor: 'pequeno', etiqueta: 'Pequeño' },
  { valor: 'mediano', etiqueta: 'Mediano' },
  { valor: 'grande', etiqueta: 'Grande' }
];

const FORM_VACIO = { nombre: '', especie: 'Perro', raza: '', edad: 1, tamano: 'mediano', necesidadesEspeciales: '' };

export default function Mascotas() {
  const [mascotas, setMascotas] = useState([]);
  const [verPapelera, setVerPapelera] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [busqueda, setBusqueda] = useState('');

  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState(FORM_VACIO);
  const [errorForm, setErrorForm] = useState('');
  const [guardando, setGuardando] = useState(false);

  const [accionConfirmar, setAccionConfirmar] = useState(null);

  async function cargar() {
    setCargando(true);
    try {
      const data = await listarMascotas({ incluirInactivas: verPapelera });
      setMascotas(data);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [verPapelera]);

  const mascotasFiltradas = useMemo(() => {
    const base = verPapelera ? mascotas.filter((m) => !m.estaActivo) : mascotas.filter((m) => m.estaActivo);
    if (!busqueda) return base;
    const q = busqueda.toLowerCase();
    return base.filter((m) => m.nombre.toLowerCase().includes(q) || m.especie.toLowerCase().includes(q) || m.raza.toLowerCase().includes(q));
  }, [mascotas, verPapelera, busqueda]);

  function abrirCrear() {
    setEditando(null);
    setForm(FORM_VACIO);
    setErrorForm('');
    setModalAbierto(true);
  }

  function abrirEditar(m) {
    setEditando(m);
    setForm({
      nombre: m.nombre,
      especie: m.especie,
      raza: m.raza,
      edad: m.edad,
      tamano: m.tamano,
      necesidadesEspeciales: m.necesidadesEspeciales
    });
    setErrorForm('');
    setModalAbierto(true);
  }

  async function manejarGuardar(e) {
    e.preventDefault();
    setErrorForm('');
    setGuardando(true);
    try {
      if (editando) {
        await actualizarMascota(editando.id, form);
        setExito(`Se actualizó a ${form.nombre}.`);
      } else {
        await crearMascota(form);
        setExito(`Se registró a ${form.nombre}.`);
      }
      setModalAbierto(false);
      await cargar();
    } catch (err) {
      setErrorForm(err.message);
    } finally {
      setGuardando(false);
    }
  }

  async function ejecutarAccion(tipo, mascota) {
    try {
      if (tipo === 'papelera') await moverAPapelera(mascota.id);
      if (tipo === 'restaurar') await restaurarMascota(mascota.id);
      if (tipo === 'eliminar') await eliminarDefinitivo(mascota.id);
      setExito(
        tipo === 'papelera'
          ? `${mascota.nombre} se movió a la papelera.`
          : tipo === 'restaurar'
          ? `${mascota.nombre} fue restaurada.`
          : `${mascota.nombre} se eliminó definitivamente.`
      );
      setAccionConfirmar(null);
      await cargar();
    } catch (err) {
      setAccionConfirmar(null);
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

      <div className="tarjeta" style={{ marginBottom: 16 }}>
        <p className="texto-ayuda-limitaciones">
          <IconInfo width={16} height={16} />
          <span>
            La API filtra las mascotas por el dueño autenticado: estás viendo las registradas bajo tu propia cuenta
            de administrador.
          </span>
        </p>
      </div>

      <div className="tabs-pista" style={{ marginBottom: 16 }}>
        <button className={`tab-item${!verPapelera ? ' activo' : ''}`} onClick={() => setVerPapelera(false)}>
          <IconPaw width={14} height={14} />
          Activas
        </button>
        <button className={`tab-item${verPapelera ? ' activo' : ''}`} onClick={() => setVerPapelera(true)}>
          <IconTrash width={14} height={14} />
          Papelera
        </button>
      </div>

      <div className="barra-superior-pagina">
        <div className="campo-con-icono">
          <IconSearch width={15} height={15} />
          <input
            placeholder="Buscar por nombre, especie o raza..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
        {!verPapelera && (
          <button className="btn btn-primario" onClick={abrirCrear}>
            <IconPlus width={15} height={15} />
            Nueva mascota
          </button>
        )}
      </div>

      <div className="tarjeta">
        {cargando ? (
          <Spinner oscuro texto="Cargando mascotas..." />
        ) : (
          <div className="tabla-wrap">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Especie</th>
                  <th>Raza</th>
                  <th>Edad</th>
                  <th>Tamaño</th>
                  <th>Necesidades especiales</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {mascotasFiltradas.length === 0 && (
                  <tr className="fila-vacia">
                    <td colSpan={7}>{verPapelera ? 'La papelera está vacía.' : 'Aún no hay mascotas registradas.'}</td>
                  </tr>
                )}
                {mascotasFiltradas.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <div className="nombre-con-avatar">
                        {/* Placeholder: reemplazar por <img src={m.fotoUrl}> cuando la API exponga foto de la mascota */}
                        <div className="avatar-foto">
                          <IconPaw width={14} height={14} />
                        </div>
                        <span style={{ fontWeight: 700 }}>{m.nombre}</span>
                      </div>
                    </td>
                    <td>{m.especie}</td>
                    <td style={{ opacity: 0.85 }}>{m.raza}</td>
                    <td style={{ opacity: 0.85 }}>{m.edad} años</td>
                    <td>
                      <Badge tipo="lila">{TAMANOS.find((t) => t.valor === m.tamano)?.etiqueta || m.tamano}</Badge>
                    </td>
                    <td style={{ opacity: 0.75, fontSize: '0.86rem' }}>{m.necesidadesEspeciales}</td>
                    <td style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                      {!verPapelera ? (
                        <>
                          <button className="btn btn-pequeno btn-suave" onClick={() => abrirEditar(m)}>
                            <IconEdit width={13} height={13} />
                            Editar
                          </button>
                          <button
                            className="btn btn-pequeno btn-durazno"
                            onClick={() => setAccionConfirmar({ tipo: 'papelera', mascota: m })}
                          >
                            <IconTrash width={13} height={13} />
                            Papelera
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            className="btn btn-pequeno btn-menta"
                            onClick={() => setAccionConfirmar({ tipo: 'restaurar', mascota: m })}
                          >
                            <IconRestore width={13} height={13} />
                            Restaurar
                          </button>
                          <button
                            className="btn btn-pequeno btn-peligro"
                            onClick={() => setAccionConfirmar({ tipo: 'eliminar', mascota: m })}
                          >
                            <IconX width={13} height={13} />
                            Eliminar
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalAbierto && (
        <Modal titulo={editando ? `Editar a ${editando.nombre}` : 'Nueva mascota'} onCerrar={() => setModalAbierto(false)}>
          {errorForm && (
            <div className="alerta alerta-error">
              <IconX width={15} height={15} />
              <span>{errorForm}</span>
            </div>
          )}
          <form onSubmit={manejarGuardar}>
            <div className="campo">
              <label>Nombre</label>
              <input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required />
            </div>
            <div className="fila-campos">
              <div className="campo">
                <label>Especie</label>
                <input
                  value={form.especie}
                  onChange={(e) => setForm({ ...form, especie: e.target.value })}
                  disabled={Boolean(editando)}
                />
                {editando && <span className="campo-ayuda">La especie no se puede editar (la API no lo permite).</span>}
              </div>
              <div className="campo">
                <label>Raza</label>
                <input value={form.raza} onChange={(e) => setForm({ ...form, raza: e.target.value })} />
              </div>
            </div>
            <div className="fila-campos">
              <div className="campo">
                <label>Edad (años)</label>
                <input
                  type="number"
                  min={0}
                  max={25}
                  value={form.edad}
                  onChange={(e) => setForm({ ...form, edad: e.target.value })}
                  required
                />
              </div>
              <div className="campo">
                <label>Tamaño</label>
                <select value={form.tamano} onChange={(e) => setForm({ ...form, tamano: e.target.value })}>
                  {TAMANOS.map((t) => (
                    <option key={t.valor} value={t.valor}>
                      {t.etiqueta}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="campo">
              <label>Necesidades especiales</label>
              <textarea
                rows={3}
                value={form.necesidadesEspeciales}
                onChange={(e) => setForm({ ...form, necesidadesEspeciales: e.target.value })}
              />
            </div>
            <button
              className="btn btn-primario"
              type="submit"
              disabled={guardando}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              {guardando ? <span className="spinner" /> : editando ? 'Guardar cambios' : 'Registrar mascota'}
            </button>
          </form>
        </Modal>
      )}

      {accionConfirmar && (
        <ConfirmDialog
          titulo={
            accionConfirmar.tipo === 'papelera'
              ? 'Mover a papelera'
              : accionConfirmar.tipo === 'restaurar'
              ? 'Restaurar mascota'
              : 'Eliminar definitivamente'
          }
          mensaje={
            accionConfirmar.tipo === 'papelera'
              ? `"${accionConfirmar.mascota.nombre}" se marcará como inactiva y se moverá a la papelera.`
              : accionConfirmar.tipo === 'restaurar'
              ? `"${accionConfirmar.mascota.nombre}" volverá a aparecer en la lista de mascotas activas.`
              : `Esta acción es irreversible. Si "${accionConfirmar.mascota.nombre}" tiene historial de servicios, la API rechazará el borrado.`
          }
          textoConfirmar={
            accionConfirmar.tipo === 'papelera' ? 'Mover' : accionConfirmar.tipo === 'restaurar' ? 'Restaurar' : 'Eliminar'
          }
          peligro={accionConfirmar.tipo === 'eliminar'}
          onCerrar={() => setAccionConfirmar(null)}
          onConfirmar={() => ejecutarAccion(accionConfirmar.tipo, accionConfirmar.mascota)}
        />
      )}
    </div>
  );
}
