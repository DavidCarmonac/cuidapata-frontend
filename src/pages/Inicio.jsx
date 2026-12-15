import { useEffect, useState } from 'react';
import { obtenerStats } from '../api/admin';
import Spinner from '../components/Spinner';
import { IconUsers, IconHome, IconPaw, IconBell, IconCheck, IconX } from '../components/Icons';

function formatearSoles(valor) {
  return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(valor || 0);
}

export default function Inicio() {
  const [stats, setStats] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    obtenerStats()
      .then(setStats)
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, []);

  if (cargando) return <Spinner oscuro texto="Cargando métricas..." />;
  if (error)
    return (
      <div className="alerta alerta-error">
        <IconX width={15} height={15} />
        <span>{error}</span>
      </div>
    );

  const tarjetas = [
    { etiqueta: 'Usuarios totales', valor: stats.totalUsuarios, icono: IconUsers, tono: 't-azul' },
    { etiqueta: 'Dueños', valor: stats.totalDuenos, icono: IconHome, tono: 't-lila' },
    { etiqueta: 'Cuidadores', valor: stats.totalCuidadores, icono: IconPaw, tono: 't-azul' },
    { etiqueta: 'Solicitudes totales', valor: stats.totalSolicitudes, icono: IconBell, tono: 't-lila' },
    { etiqueta: 'Solicitudes completadas', valor: stats.solicitudesCompletadas, icono: IconCheck, tono: 't-menta' },
    { etiqueta: 'Volumen bruto', valor: formatearSoles(stats.volumenBruto), icono: IconBell, tono: 't-durazno' },
    { etiqueta: 'Ingresos de la plataforma', valor: formatearSoles(stats.ingresosPlataforma), icono: IconHome, tono: 't-azul' }
  ];

  return (
    <div>
      <div className="grid-stats">
        {tarjetas.map((t) => (
          <div key={t.etiqueta} className="tarjeta stat-card">
            <div className={`stat-icono ${t.tono}`}>
              <t.icono width={20} height={20} />
            </div>
            <div className="stat-texto">
              <div className="valor">{t.valor}</div>
              <div className="etiqueta">{t.etiqueta}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="tarjeta">
        <h3 style={{ marginBottom: 10 }}>Bienvenido</h3>
        <p style={{ lineHeight: 1.6, opacity: 0.75, fontSize: '0.92rem' }}>
          Desde las pestañas de arriba puedes gestionar los <strong>usuarios</strong>, las{' '}
          <strong>mascotas</strong> y los <strong>servicios</strong> ofrecidos por los cuidadores registrados en
          CuidaPata.
        </p>
      </div>
    </div>
  );
}
