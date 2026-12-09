# dessin

Red social para diseñadores: un lugar para compartir procesos, pedir feedback y aprender de otras miradas.
Trabajo Práctico 2 de **Programación IV** — Tecnicatura Universitaria en Programación, UTN Facultad Regional Avellaneda.

## Funcionalidades

**Usuarios**

- Registro y login con JWT.
- Feed de publicaciones con **scroll infinito**.
- Crear publicaciones con título, texto e imágenes opcionales (hasta 4, máx. 2 MB c/u).
- Me gusta, guardar y compartir publicaciones con otros usuarios (sección _Compartidos_).
- Detalle de publicación con comentarios (crear y editar los propios).
- Perfil propio y de otros usuarios, con edición de perfil y pestaña de guardados.
- PWA instalable.

**Sesión**

- El token vence a los **60 segundos**.
- A los **30 segundos antes del vencimiento** aparece un modal de aviso con cuenta regresiva.
- Si un admin deshabilita una cuenta, el usuario ve un aviso y se le cierra la sesión.

**Administrador** (`/admin`)

- Listado de usuarios: alta de usuarios, y habilitar / deshabilitar cuentas.
- Dashboard con estadísticas y gráficos: publicaciones por usuario, comentarios por día, comentarios por publicación, ingresos por usuario, visitas a perfiles y me gusta por día. Todos con filtro por período.
- Los datos ya están precargados para poder ver los gráficos funcionando.

## Tecnologías

| Capa     | Stack                                                                                                                          |
| -------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Frontend | Angular 22 (standalone components, signals), Optimus UI (fork de PrimeNG), Chart.js + ng2-charts, Angular Service Worker (PWA) |
| Backend  | NestJS 12, MongoDB con Mongoose, JWT, class-validator                                                                          |
| Imágenes | Cloudinary                                                                                                                     |
| Deploy   | Vercel                                                                                                                         |
