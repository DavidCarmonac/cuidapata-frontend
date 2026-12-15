import { apiFetch } from './client';

export function listarMascotas({ incluirInactivas = false } = {}) {
  return apiFetch('/api/pets', { params: { incluirInactivas } });
}

export function crearMascota(datos) {
  return apiFetch('/api/pets', { method: 'POST', body: datos });
}

export function actualizarMascota(id, datos) {
  return apiFetch(`/api/pets/${id}`, { method: 'PUT', body: datos });
}

/** Soft delete: la manda a la papelera (esta_activo = false). */
export function moverAPapelera(id) {
  return apiFetch(`/api/pets/${id}`, { method: 'DELETE' });
}

export function restaurarMascota(id) {
  return apiFetch(`/api/pets/${id}/restore`, { method: 'PATCH' });
}

/** Eliminación física definitiva (falla si tiene historial de servicios). */
export function eliminarDefinitivo(id) {
  return apiFetch(`/api/pets/${id}/permanent`, { method: 'DELETE' });
}
