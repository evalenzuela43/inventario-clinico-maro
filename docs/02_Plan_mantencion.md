# Plan de mantenimiento
Responsables propuestos: dueño del sistema (prioriza), desarrollador (código), administrador TI (AWS, Auth y DB), encargado bodega (aceptación), auditor (revisión independiente). Recursos: repositorio privado, ambiente de pruebas independiente, AWS Amplify, Supabase, npm, k6, registro de incidencias y presupuesto de hosting/backups a confirmar.

| Actividad | Frecuencia | Responsable | Herramienta / evidencia |
|---|---|---|---|
| Revisar errores, alertas y disponibilidad | Diario | TI | Logs Amplify/Supabase; ticket |
| Revisar fallos de correo y cron | Diario | TI | Logs Edge Functions/Resend |
| Verificar stock, mermas y alertas | Semanal | Bodega | Dashboard y acta |
| Revisar dependencias y vulnerabilidades | Semanal y ante alerta | Desarrollo | npm audit, changelog, PR |
| Respaldar datos y objetos | Diario, según plan contratado | TI | Backup DB y Storage separado |
| Probar restauración en ambiente aislado | Mensual | TI | Acta, tiempos y conteos |
| Revisar roles, bajas, MFA y auditoría | Mensual y al cambiar función | TI/auditor | Matriz de accesos y ticket |
| Pruebas unitarias, integración y carga | Cada versión; carga mensual | Desarrollo | CI, CP01–CP23, k6 |
| Revisar índices, cuotas, costos y latencia | Mensual | TI | EXPLAIN, métricas, facturación |
| Revisar roadmap, privacidad y retención | Trimestral | Dueño/auditor | Acta, riesgos y backlog |

## Incidentes
P1: caída, exposición de datos, stock inconsistente; respuesta objetivo 30 min y contención inmediata. P2: módulo degradado; respuesta 4 horas hábiles. P3: defecto menor; respuesta 1 día hábil. Metas propuestas, no SLA contratado. Registrar impacto, fecha, responsable, causa, acciones y cierre. Ante exposición: restringir acceso, preservar evidencia, rotar secretos y escalar al responsable institucional.

## Cambios y reversión
Ticket con motivo, riesgo, pruebas, respaldo, aprobación del dueño y ventana; rama y PR; staging; npm test/build; integración y aceptación; despliegue; verificar login, inventario y compras. Si falla seguridad, stock o login, detener y volver al artefacto anterior. Para migraciones, preferir corrección hacia adelante; restauración solo tras evaluar pérdida de datos. Objetivo inicial RPO 24h/RTO 4h sujeto a plan y ensayo. No prometerlo sin medir.

## Escalabilidad
Revisar si p95 supera 500 ms de forma sostenida, CPU/DB o cuotas superan 70% o crecen errores. Analizar índices, paginación y consultas, luego dimensionar plan; validar en carga antes de cambios. Presupuesto y capacidad real por confirmar.
