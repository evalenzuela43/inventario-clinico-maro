# Estructura de presentación final
1. Portada: sistema, integrantes, cliente y objetivo.
2. Diagnóstico: stock, vencimientos, reposición y trazabilidad; no afirmar ahorros medidos.
3. Propuesta de valor: FEFO, alertas y decisiones de compra.
4. Arquitectura: navegador HTTPS → AWS → Supabase (Auth, PostgreSQL, funciones).
5. Modelo de datos: insumos, lotes, movimientos, proveedores, precios, órdenes, usuarios y auditoría.
6. Interfaz: mostrar capturas reales de escritorio y móvil y aprobación de identidad.
7. Demostración: login MFA, ingreso, salida FEFO, alertas, compra, PDF, permisos y auditoría.
8. Seguridad: RLS y RBAC, MFA, mínimo privilegio, secretos y auditoría; demostrar denegación de acceso.
9. Resultados: gráfico 13 aprobadas y 0 fallidas en unitarias; integración y carga solo si ejecutadas.
10. Mantenimiento: responsables, frecuencias, RPO/RTO objetivos, escalabilidad y reversión.
11. Comparación con retroalimentación: diseño y pruebas, mostrar antes/después.
12. Cierre: beneficios esperados y límites; preguntas.
## Defensa
- ¿Por qué Supabase? Conserva PostgreSQL, autenticación y datos; AWS hospeda la aplicación.
- ¿Por qué FEFO? Prioriza el vencimiento más cercano, reduciendo riesgo de merma.
- ¿Por qué RLS además de menú por rol? El menú no impide llamadas directas; la base debe autorizar cada operación.
- ¿Cómo evitan stock negativo? Transacción y bloqueo de filas en la función de salida, verificar versión aplicada.
- ¿Qué demuestran las 13 pruebas? Comportamiento unitario de FEFO, roles, búsqueda y paginación; no integración completa.
- ¿Qué pasa si falla un despliegue? Revertir versión del código y verificar acceso; no restaurar DB indiscriminadamente.
- ¿Cómo demuestran trabajo en equipo? Commits, PR, actas y contribuciones reales, no inventadas.
