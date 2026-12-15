import { useEffect, useMemo, useState } from 'react';
import { listarCuidadores, guardarMiPerfilCuidador, TIPOS_SERVICIO } from '../api/sitters';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/Badge';
import Spinner from '../components/Spinner';
import { IconStar, IconInfo, IconCheck, IconX, IconMapPin } from '../components/Icons';

const FORM_VACIO = {
  biografia: '',
  anosExperiencia: 1,
  tarifaHora: 25,
  distrito: 'Miraflores',
  serviciosOfrecidos: []
};

/** Misma pluralización que ExplorarCuidadoresViewController.swift en la app iOS. */
function textoResenas(calificacion, resenas) {
  const puntaje = calificacion ?? 5;
  const esEntero = puntaje % 1 === 0;
  const puntajeTexto = esEntero ? puntaje.toFixed(0) : puntaje.toFixed(1);
  const palabraEstrella = puntajeTexto === '1' ? 'estrella' : 'estrellas';
  const palabraResena = resenas === 1 ? 'reseña' : 'reseñas';
  return `${puntajeTexto} ${palabraEstrella} (${resenas ?? 0} ${palabraResena})`;
}

export default function Servicios() {
  const { usuario } = useAuth();
  const [cuidadores, setCuidadores] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  const [distritoFiltro, setDistritoFiltro] = useState('');
  const [servicioFiltro, setServicioFiltro] = useState('todos');

  const [form, setForm] = useState(FORM_VACIO);
  const [guardando, setGuardando] = useState(false);
  const [errorForm, setErrorForm] = useState('');

  async function cargar() {
    setCargando(true);
    try {
      const data = await listarCuidadores({
        distrito: distritoFiltro || undefined,
        servicio: servicioFiltro === 'todos' ? undefined : servicioFiltro
      });
      setCuidadores(data);
      setError('');

      const miPerfil = data.find((c) => c.usuarioId === usuario.id);
      if (miPerfil) {
        setForm({
          biografia: miPerfil.biografia || '',
          anosExperiencia: miPerfil.anosExperiencia || 1,
          tarifaHora: miPerfil.tarifaHora || 25,
          distrito: miPerfil.distrito || 'Miraflores',
          serviciosOfrecidos: miPerfil.serviciosOfrecidos || []
        });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [distritoFiltro, servicioFiltro]);

  const distritosDisponibles = useMemo(() => {
    const set = new Set(cuidadores.map((c) => c.distrito).filter(Boolean));
    return Array.from(set);
  }, [cuidadores]);

  function alternarServicio(valor) {
    setForm((prev) => ({
      ...prev,
      serviciosOfrecidos: prev.serviciosOfrecidos.includes(valor)
        ? prev.serviciosOfrecidos.filter((s) => s !== valor)
        : [...prev.serviciosOfrecidos, valor]
    }));
  }

  async function manejarGuardarPerfil(e) {
    e.preventDefault();
    setErrorForm('');

    if (form.serviciosOfrecidos.length === 0) {
      setErrorForm('Selecciona al menos un servicio que ofrezcas.');
      return;
    }

    setGuardando(true);
    try {
      await guardarMiPerfilCuidador(form);
      setExito('Tus servicios se actualizaron correctamente.');
      await cargar();
    } catch (err) {
      setErrorForm(err.message);
    } finally {
      setGuardando(false);
    }
  }

  function etiquetaServicio(valor) {
    return TIPOS_SERVICIO.find((t) => t.valor === valor)?.etiqueta || valor;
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
            CuidaPata no modela los servicios como un catálogo propio: viven dentro del perfil de cada cuidador.
            Aquí puedes <strong>ver</strong> los servicios de todos los cuidadores y <strong>editar los tuyos</strong>{' '}
            (tu cuenta de administrador también tiene un perfil de cuidador en la API).
          </span>
        </p>
      </div>

      <div className="tarjeta" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 14, fontSize: '1.05rem' }}>Mis servicios ofrecidos</h3>
        {errorForm && (
          <div className="alerta alerta-error">
            <IconX width={15} height={15} />
            <span>{errorForm}</span>
          </div>
        )}
        <form onSubmit={manejarGuardarPerfil}>
          <div className="fila-campos">
            <div className="campo">
              <label>Tarifa por hora (S/)</label>
              <input
                type="number"
                min="1"
                step="0.5"
                value={form.tarifaHora}
                onChange={(e) => setForm({ ...form, tarifaHora: e.target.value })}
                required
              />
            </div>
            <div className="campo">
              <label>Años de experiencia</label>
              <input
                type="number"
                min="0"
                value={form.anosExperiencia}
                onChange={(e) => setForm({ ...form, anosExperiencia: e.target.value })}
              />
            </div>
          </div>
          <div className="campo">
            <label>Distrito</label>
            <input value={form.distrito} onChange={(e) => setForm({ ...form, distrito: e.target.value })} />
          </div>
          <div className="campo">
            <label>Biografía</label>
            <textarea rows={2} value={form.biografia} onChange={(e) => setForm({ ...form, biografia: e.target.value })} />
          </div>
          <div className="campo">
            <label>Servicios que ofreces</label>
            <div className="checks-servicios">
              {TIPOS_SERVICIO.map((t) => (
                <button
                  type="button"
                  key={t.valor}
                  className={`check-servicio${form.serviciosOfrecidos.includes(t.valor) ? ' marcado' : ''}`}
                  onClick={() => alternarServicio(t.valor)}
                >
                  {form.serviciosOfrecidos.includes(t.valor) && <IconCheck width={12} height={12} />}
                  {t.etiqueta}
                </button>
              ))}
            </div>
          </div>
          <button className="btn btn-primario" type="submit" disabled={guardando}>
            {guardando ? <span className="spinner" /> : 'Guardar mis servicios'}
          </button>
        </form>
      </div>

      <div className="barra-superior-pagina">
        <h3 style={{ fontSize: '1.05rem' }}>Catálogo de cuidadores y servicios</h3>
        <div className="buscador">
          <select className="select-simple" value={servicioFiltro} onChange={(e) => setServicioFiltro(e.target.value)}>
            <option value="todos">Todos los servicios</option>
            {TIPOS_SERVICIO.map((t) => (
              <option key={t.valor} value={t.valor}>
                {t.etiqueta}
              </option>
            ))}
          </select>
          <select className="select-simple" value={distritoFiltro} onChange={(e) => setDistritoFiltro(e.target.value)}>
            <option value="">Todos los distritos</option>
            {distritosDisponibles.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="tarjeta">
        {cargando ? (
          <Spinner oscuro texto="Cargando cuidadores..." />
        ) : (
          <div className="tabla-wrap">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Cuidador</th>
                  <th>Distrito</th>
                  <th>Tarifa/h</th>
                  <th>Servicios</th>
                  <th>Calificación</th>
                  <th>Disponible</th>
                </tr>
              </thead>
              <tbody>
                {cuidadores.length === 0 && (
                  <tr className="fila-vacia">
                    <td colSpan={6}>No hay cuidadores que coincidan con el filtro.</td>
                  </tr>
                )}
                {cuidadores.map((c) => (
                  <tr key={c.usuarioId}>
                    <td style={{ fontWeight: 700 }}>
                      {c.nombreCompleto}
                      {c.usuarioId === usuario.id && (
                        <span style={{ opacity: 0.55, fontWeight: 600 }}> (tu cuenta)</span>
                      )}
                    </td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, opacity: 0.85 }}>
                        <IconMapPin width={13} height={13} />
                        {c.distrito}
                      </span>
                    </td>
                    <td style={{ fontWeight: 700 }}>S/ {Number(c.tarifaHora).toFixed(2)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {c.serviciosOfrecidos.map((s) => (
                          <Badge key={s} tipo="lila">
                            {etiquetaServicio(s)}
                          </Badge>
                        ))}
                      </div>
                    </td>
                    <td>
                      <Badge tipo="estrella" icono={IconStar}>
                        {textoResenas(c.calificacionPromedio, c.totalResenas)}
                      </Badge>
                    </td>
                    <td>
                      <Badge tipo={c.estaDisponible ? 'exito' : 'alerta'}>{c.estaDisponible ? 'Sí' : 'No'}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
