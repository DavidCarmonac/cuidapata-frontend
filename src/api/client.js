export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

/**
 * Lee el token guardado y arma los headers comunes.
 */
function headersConToken() {
  const token = localStorage.getItem('cp_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

/**
 * Pequeño wrapper sobre fetch que:
 * - agrega la URL base y el token JWT
 * - lanza un error legible con el mensaje que manda la API
 * - si recibe 401, limpia la sesión para forzar el login de nuevo
 */
export async function apiFetch(path, { method = 'GET', body, params } = {}) {
  let url = `${API_URL}${path}`;

  if (params) {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
    ).toString();
    if (query) url += `?${query}`;
  }

  const res = await fetch(url, {
    method,
    headers: headersConToken(),
    body: body ? JSON.stringify(body) : undefined
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    if (res.status === 401) {
      localStorage.removeItem('cp_token');
      localStorage.removeItem('cp_usuario');
    }
    const mensaje = data?.error || `Error ${res.status} al conectarse con la API`;
    const error = new Error(mensaje);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}
