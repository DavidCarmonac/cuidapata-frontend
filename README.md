# CuidaPata Admin

Panel web de gestión (React + Vite) para la API **CuidaPata**. Permite iniciar sesión como
administrador y gestionar **Usuarios** y **Mascotas**.

Usa la paleta de colores real de la app iOS (`UIColor+CuidaPata.swift`). El tema arranca siempre en
**claro**, con un botón (ícono sol/luna en el encabezado) para pasar a oscuro manualmente; la
elección se recuerda en el navegador.

## 1. Requisitos

- Node.js 18+
- La API de `CuidaPata-API-main` corriendo (por defecto en `http://localhost:3000`), con su base
  de datos MySQL y variables de entorno (`DATABASE_URL`, `JWT_SECRET`, etc.) ya configuradas.
- Una cuenta con `rol = 'admin'` en la base de datos para poder entrar al panel (los endpoints de
  administración exigen ese rol).

## 2. Instalación

```bash
npm install
cp .env.example .env
# Edita .env si tu API no corre en http://localhost:3000
npm run dev
```

Abre `http://localhost:5173` e inicia sesión con un correo/contraseña de un usuario `admin`.

> **No corras `npm audit fix --force`** en este proyecto. `npm audit` puede marcar una
> vulnerabilidad moderada de `esbuild` (solo afecta al servidor de desarrollo, no a producción:
> https://github.com/advisories/GHSA-67mh-4wv8-2f99) y su "solución" es subir Vite a una versión
> mayor que todavía no es compatible con `@vitejs/plugin-react`, lo que rompe `npm install`. Las
> versiones de `vite` y `@vitejs/plugin-react` en este `package.json` ya están fijadas a una
> combinación que funciona.

## 3. Qué puedes hacer en cada sección

### Usuarios
- Listar todos los usuarios (`GET /api/admin/users`).
- Crear nuevas cuentas de **administrador** (`POST /api/admin/users`, requiere Firebase Admin
  configurado en el backend).
- Activar / desactivar cuentas (`PATCH /api/admin/users/:id/toggle`).
- **Limitación de la API actual:** no existe un endpoint para editar nombre/correo ni para borrar
  un usuario por completo, así que esas acciones no aparecen en la interfaz.

### Mascotas
CRUD completo usando `/api/pets`:
- Crear, editar, mandar a la papelera (soft delete), restaurar y eliminar definitivamente.
- **Importante:** esta ruta de la API filtra siempre por el dueño autenticado
  (`WHERE dueno_id = req.user.id`), así que el panel muestra las mascotas registradas bajo la
  propia cuenta de administrador, no las de todos los dueños del sistema.

## 4. Estructura

```
src/
  api/          llamadas fetch a cada grupo de endpoints
  context/      AuthContext (login, logout, token en localStorage)
                ThemeContext (tema claro/oscuro, persistido en localStorage)
  components/   AppHeader, Modal, Badge, etc.
  pages/        Login, Inicio, Usuarios, Mascotas
  index.css     paleta de colores + estilos (tema vía [data-theme])
```

## 5. Si quieres CRUD completo de Usuarios

Eso requiere agregar endpoints nuevos en `CuidaPata-API-main` (por ejemplo `PUT /api/admin/users/:id`,
`DELETE /api/admin/users/:id`). El frontend ya está listo para consumirlos en cuanto existan — solo
habría que sumar las funciones correspondientes en `src/api/`.
