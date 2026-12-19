# Aceptación final — ambas rúbricas
Identidad visual: propuesta roja y grafito del prototipo; obtener aprobación y colores oficiales del cliente antes de afirmar cumplimiento corporativo. La actualización no modifica package.json, lockfile, .env.local ni migraciones ya aplicadas.
## Rúbrica anterior
| Criterio | Evidencia incorporada | Pendiente de aceptación |
|---|---|---|
| 3.1.1.1 | Navegación por rol, filtros y paginación | Validación de flujos por bodega/compras |
| 3.1.1.2 | Diseño unificado, responsive, navegación activa | Marca oficial, capturas escritorio/móvil |
| 3.1.2.3 | Diagnóstico SQL de restricciones e índices | Revisar resultados reales y DER |
| 3.1.2.4 | Diagnóstico SQL de índices y estadísticas | EXPLAIN ANALYZE en staging y normalización |
| 3.1.3.5 | Centro seguridad, MFA, RLS en migración 004 | Confirmar migraciones y pruebas negativas |
| 3.1.3.6 | Propuesta de PR y revisión | Historial auténtico de contribuciones |
| 3.1.4.7 | Guía de instalación y AWS | Build y despliegue real |
| 3.1.4.8 | Documentación en docs | Reproducción independiente |
| 3.1.5.9 | Matriz CP y pruebas unitarias | Integración y estrés |
| 3.1.5.10 | Registro TAP real | Registrar cada caso pendiente |
| 3.1.5.11 | 13/13 unitarias | Validar contra DB, no extrapolar |
| 3.1.6.12 | Matriz esperado/obtenido | Registrar discrepancias reales |
| 3.1.6.13 | Backlog según riesgos | Priorizar con resultados |
| 3.1.6.14 | Guion de defensa | Ensayo oral |
| 3.1.6.15 | Informe técnico previo | Integrar resultados, formato institucional |
## Rúbrica nueva (100 puntos)
| Criterio | Máx. | Evidencia / condición para destacado |
|---|---:|---|
| 4.1.1.1 | 10 | Informe 01 + arquitectura y resultados reales |
| 4.1.2.2 | 20 | Demostración de módulos y aceptación CP |
| 4.1.2.3 | 10 | MFA/RLS/HTTPS y evidencias; no afirmar certificación |
| 4.1.4.4 | 20 | Plan 02 + responsables, recursos, ensayos de recuperación |
| 4.1.3.5 | 10 | Guion de diapositivas, capturas reales y PPT final |
| 4.1.3.6 | 10 | 13/13 unitarias; resultados integración y rendimiento pendientes |
| 4.1.3.7 | 10 | Ensayo claro con lenguaje técnico |
| 4.1.3.8 | 10 | Defender decisiones y aportes personales auténticos |
## Secuencia antes de AWS
1. Respaldar datos y comprobar restauración en staging; ejecutar diagnóstico SQL.
2. Confirmar migraciones 001–005 existentes, sin volver a inicializar producción. Aplicar solo cambios necesarios tras revisión.
3. Ejecutar npm audit, npm test, npm run build con las versiones locales actualizadas.
4. Verificar casos CP en una base aislada y recopilar evidencias.
5. Publicar en AWS con variables públicas de Supabase y HTTPS; no migrar datos. Verificar compatibilidad del servicio de hosting con la versión instalada.
6. Configurar Site URL y redirects autorizados en Supabase; repetir pruebas de aceptación.
