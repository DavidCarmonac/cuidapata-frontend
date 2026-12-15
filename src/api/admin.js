import { apiFetch } from './client';

export function obtenerStats() {
  return apiFetch('/api/admin/stats');
}

export function listarUsuarios() {
  return apiFetch('/api/admin/users');
}

/**
 * La API solo permite crear cuentas con rol "admin" desde este panel
 * (requiere Firebase Admin configurado en el backend).
 */
export function crearUsuarioAdmin({ nombreCompleto, correo, contrasena, distrito }) {
  return apiFetch('/api/admin/users', {
    method: 'POST',
    body: { nombreCompleto, correo, contrasena, distrito }
  });
}

export function alternarEstadoUsuario(id) {
  return apiFetch(`/api/admin/users/${id}/toggle`, { method: 'PATCH' });
}

export function listarSolicitudesGlobales() {
  return apiFetch('/api/admin/requests');
}
