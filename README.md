# Fierro

App de gimnasio instalable en el celular (PWA). Arma la rutina con reglas, sin IA ni servicios pagos, y registra los entrenamientos.

- `datos.js`: ejercicios (equipo, nivel y zonas que exigen).
- `reglas.js`: arma la rutina, sugiere pesos y compara series. No toca la pantalla.
- `app.js`, `styles.css`, `index.html`: la app.
- `figura.js`: figura anatómica que se ilumina según el ejercicio.
- `demo.js`: animación de cada ejercicio (dos poses y el equipo). Todo ejercicio nuevo necesita la suya.
- `nube.js`: cuenta y sincronización con Supabase (proyecto `fierro`). La tabla y sus permisos están en `supabase/registros.sql`.
- `supabase/invitaciones.sql` y `supabase/functions/cuentas/`: links para invitar y para elegir otra contraseña, y borrado de cuenta. El registro público de Supabase tiene que seguir cerrado. Si cambian los textos legales, actualizar `TEXTOS` en `app.js`.
- `fuentes/`: Geist, con licencia OFL incluida.
- `sw.js`: uso sin internet. **Al cambiar cualquier archivo, subir `VERSION`** o los celulares no reciben el cambio.
- `pruebas/`: `node pruebas/reglas.test.js` prueba todas las combinaciones de respuestas; `node pruebas/iconos.js` regenera los íconos.

Los datos viven en `localStorage` (clave `fierro.v1`), atados a la dirección desde la que se abre la app. Hay copia y recuperación en Ajustes. Cada rutina, sesión y perfil tiene `id` y/o `updatedAt` para poder sumar Supabase después.
