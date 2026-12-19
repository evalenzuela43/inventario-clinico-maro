# Presentación y defensa — propuesta de 8 minutos
1. Problema (45 s): control de stock, vencimientos y trazabilidad. No afirmar ahorros sin datos.
2. Solución (45 s): arquitectura Next.js, AWS Amplify propuesto, Supabase y cuatro roles.
3. Inventario (90 s): como bodega crear insumo, ingresar A=10 y B=20 con vencimientos futuros diferentes; retirar 15. Esperado A=0, B=15. Mostrar dashboard y alerta. Registrar captura real.
4. Seguridad (60 s): como auditor mostrar ausencia de formularios y verificar rechazo directo por API. Como admin demostrar MFA y activación de una cuenta de prueba.
5. Compras (90 s): crear proveedor y precio, sugerencia de reposición, orden, emisión y PDF. Verificar total.
6. Resultados (60 s): gráfico 6 aprobadas / 0 fallidas unitarias; mostrar integración y latencia solo si se ejecutaron.
7. Mantención (60 s): roles, respaldo, actualización, incidentes y escalabilidad.
8. Cierre (30 s): valor esperado y próximos pasos. No afirmar publicación si no existe URL verificada.

## Preguntas probables
- ¿Por qué FEFO? Prioriza vencimiento, no fecha de ingreso; reduce exposición a merma.
- ¿Cómo evita stock negativo? Bloqueo de filas FOR UPDATE, restricciones CHECK y rollback ante insuficiencia.
- ¿Qué es RLS? Políticas por fila en PostgreSQL; no depende de ocultar botones.
- ¿Por qué MFA? Segundo factor para roles sensibles; AAL2 comprobado por backend.
- ¿Cómo se calcula una orden? RPC consulta precios autorizados y calcula total en SQL.
- ¿Qué ocurre si dos salidas compiten? Se serializa acceso a los lotes; comprobar CP22.
- ¿Cómo se conserva auditoría? Triggers registran cambios; cliente no puede escribir directamente.
- ¿Por qué AWS Amplify? Hosting de Next.js con despliegue desde repositorio y HTTPS; se mantiene Supabase para datos.
- ¿Cómo se recupera de una falla? Backups separados, ensayo de restauración y reversión controlada.
- ¿Qué resultados son reales? 6 pruebas unitarias aprobadas; otras mediciones solo tras ejecución.
- ¿Cuál fue tu contribución? Describe únicamente el trabajo que efectivamente revisaste, probaste y puedes explicar.

## Lista de evidencias
Capturas login/MFA, roles, lotes antes/después, alerta, orden PDF, auditoría, consola de pruebas, gráfica de resultados, logs de despliegue y URL HTTPS. Si algo falla, documentarlo y corregir antes de afirmar aprobación.
