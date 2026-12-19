# Informe final — Sistema de Gestión de Inventario para Insumos Clínicos

## Propuesta de valor
Centralizar el control de existencias, lotes y vencimientos para apoyar a bodega, compras y auditoría. FEFO prioriza lotes próximos a vencer, las alertas permiten anticipar reposiciones y la trazabilidad permite revisar quién hizo cada cambio. La disminución de mermas y quiebres es un beneficio esperado, no un resultado clínico medido.

## Diagnóstico y diseño
Problemas abordados: registros dispersos, riesgo de vencimientos, reposición tardía y ausencia de trazabilidad. Solución: Next.js/React en AWS Amplify (propuesto), Supabase Auth/PostgreSQL/Storage/Realtime, funciones SQL transaccionales y Edge Functions para PDF y correo. El navegador utiliza únicamente URL y clave pública; los secretos permanecen en servicios backend. No se contempla almacenar datos de pacientes.

## Componentes y aceptación
| Módulo | Regla | Evidencia a obtener |
|---|---|---|
| Inventario | ingreso por lote y fecha; salida FEFO, sin stock negativo | CP01–CP10, CP22 |
| Compras | proveedores, precios, propuesta, total calculado en SQL | CP17–CP19; PDF y emisión manual |
| Alertas | mínimo y vencimiento; generación serializada | CP16; prueba de correo |
| Seguridad | cuatro roles, RLS, MFA admin/auditor, aprobación de cuentas | CP02, CP06, CP10–CP15, CP20–CP21; prueba AAL1/AAL2 |
| Auditoría | eventos de cambios, escritura directa prohibida | CP11–CP13; revisión de nuevos triggers |
| Dashboard | indicadores de stock, vencimientos y mermas | cotejo manual contra SQL |
| Rendimiento | objetivo p95 < 500 ms en lecturas | CP23 y k6 en entorno aislado |

## Seguridad y alcance normativo
Aplicación de mínimo privilegio, autorización del lado servidor, validación de entradas, gestión de secretos y trazabilidad; referencias de control: OWASP ASVS (autenticación, autorización, validación, protección de datos), ISO/IEC 27001 (gestión de accesos, cambios, incidentes y continuidad). Se trata de una alineación técnica propuesta, no certificación ni declaración de cumplimiento integral. En Chile debe revisarse el tratamiento de nombres y correos de usuarios conforme a la normativa vigente de protección de datos con el responsable institucional; confirmar exigencias específicas de inventario según los insumos gestionados. No ingresar datos de pacientes ni producción en la demo. FEFO es criterio operativo; no acredita cumplimiento sanitario por sí solo.

## Resultados
6 de 6 pruebas unitarias aprobadas (100 %); 0 fallidas. Las 23 pruebas de integración están preparadas pero no ejecutadas. Compilación y despliegue aún no verificados. No se dispone de mediciones reales de latencia, ahorro ni reducción de merma. Comparar periodos equivalentes para medir: quiebres/insumos activos, unidades vencidas por mes, alertas atendidas/emitidas, p95 de consultas y disponibilidad. Reportar línea base y periodo posterior a piloto; no inventar valores.

## Cierre
La recuperación y correcciones constituyen una versión candidata. La aceptación final requiere compilar, probar migraciones, ejecutar casos de seguridad y negocio, verificar PDF/correo y publicar por HTTPS. La nota depende de las evidencias y la exposición del estudiante.
