# Inventario clínico — versión candidata corregida
Una sola aplicación Next.js / Supabase, recuperada de un ZIP truncado. Se recuperaron 29 archivos fuente originales con CRC verificado, excluyendo secretos, cachés y configuraciones locales. Se agregaron correcciones y documentación.

Inicio: revisar `docs/04_AWS.md` para instalación, migraciones 001–004, bootstrap de administrador y publicación. Ejecutar `npm ci`, `npm test`, `npm run dev`, `npm run build`. No usar credenciales de producción en QA.

Estado: 6 pruebas unitarias aprobadas; instalación de dependencias no completada por falta de paquetes en caché offline. Build, SQL, Edge Functions, integración y hosting no comprobados. Revisar `docs/05_Trazabilidad_rubrica.md`. MFA admin/auditor obligatorio; usuarios nuevos inactivos hasta aprobación. Las cuentas existentes no se desactivan automáticamente. Revisarlas manualmente antes del despliegue.
