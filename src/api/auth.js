import { apiFetch } from './client';

export function login(correo, contrasena) {
  return apiFetch('/api/auth/login', {
    method: 'POST',
    body: { correo, contrasena }
  });
}
