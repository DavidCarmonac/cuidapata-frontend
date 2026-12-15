import { apiFetch } from './client';

/** Catálogo de tipos de servicio que reconoce la API (ver requests.routes.js). */
export const TIPOS_SERVICIO = [
  { valor: 'paseo', etiqueta: 'Paseo' },
  { valor: 'cuidado_domicilio', etiqueta: 'Cuidado a domicilio' },
  { valor: 'guarderia', etiqueta: 'Guardería' }
];

export function listarCuidadores({ distrito, servicio } = {}) {
  return apiFetch('/api/sitters', { params: { distrito, servicio } });
}

/** Crea o actualiza el perfil de cuidador de la cuenta actualmente logueada. */
export function guardarMiPerfilCuidador(datos) {
  return apiFetch('/api/sitters/me', { method: 'PUT', body: datos });
}
