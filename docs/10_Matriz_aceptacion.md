# Matriz de aceptación — 55 casos propuestos
Ejecutar en staging con datos ficticios. Registrar fecha, responsable, evidencia y resultado; ninguno se declara aprobado sin prueba. Las 13 unitarias son evidencia separada.
| ID | Área | Resultado esperado | Obtenido | Estado |
|---|---|---|---|---|
| CP01 | Autenticación | Login válido | — | Pendiente |
| CP02 | Autenticación | Contraseña incorrecta | — | Pendiente |
| CP03 | Autenticación | Usuario inactivo | — | Pendiente |
| CP04 | Autenticación | MFA alta pendiente y reintento | — | Pendiente |
| CP05 | Autenticación | Código TOTP inválido | — | Pendiente |
| CP06 | Autenticación | Cierre de sesión | — | Pendiente |
| CP07 | Seguridad | Anónimo sin acceso | — | Pendiente |
| CP08 | Seguridad | Bodega sin auditoría | — | Pendiente |
| CP09 | Seguridad | Comprador sin escritura inventario | — | Pendiente |
| CP10 | Seguridad | Auditor sin modificación | — | Pendiente |
| CP11 | Seguridad | Admin AAL1 bloqueado | — | Pendiente |
| CP12 | Seguridad | Admin AAL2 autorizado | — | Pendiente |
| CP13 | Seguridad | Acceso directo RPC sin rol denegado | — | Pendiente |
| CP14 | Seguridad | Modificar propio rol denegado | — | Pendiente |
| CP15 | Seguridad | Modificar total compra denegado | — | Pendiente |
| CP16 | Seguridad | Historial MFA solo propio | — | Pendiente |
| CP17 | Inventario | Crear insumo | — | Pendiente |
| CP18 | Inventario | SKU duplicado | — | Pendiente |
| CP19 | Inventario | Ingresar lote válido | — | Pendiente |
| CP20 | Inventario | Cantidad cero rechazada | — | Pendiente |
| CP21 | Inventario | Fecha pasada rechazada | — | Pendiente |
| CP22 | Inventario | Lote existente con fecha distinta rechazado | — | Pendiente |
| CP23 | Inventario | Salida FEFO | — | Pendiente |
| CP24 | Inventario | Stock insuficiente sin cambios parciales | — | Pendiente |
| CP25 | Inventario | Stock crítico filtrado | — | Pendiente |
| CP26 | Inventario | Alerta sin duplicados | — | Pendiente |
| CP27 | Compras | Crear proveedor | — | Pendiente |
| CP28 | Compras | Registrar precio | — | Pendiente |
| CP29 | Compras | Comparar precios | — | Pendiente |
| CP30 | Compras | Propuesta reposición | — | Pendiente |
| CP31 | Compras | Orden válida | — | Pendiente |
| CP32 | Compras | Orden sin precio rechazada | — | Pendiente |
| CP33 | Compras | Emitir borrador | — | Pendiente |
| CP34 | Compras | PDF orden extensa | — | Pendiente |
| CP35 | Usuarios | Listar autorizados | — | Pendiente |
| CP36 | Usuarios | Buscar correo | — | Pendiente |
| CP37 | Usuarios | Cambiar rol autorizado | — | Pendiente |
| CP38 | Usuarios | Desactivar otro usuario | — | Pendiente |
| CP39 | Usuarios | Cuenta nueva pendiente | — | Pendiente |
| CP40 | Auditoría | Ingreso genera evento | — | Pendiente |
| CP41 | Auditoría | Salida genera evento | — | Pendiente |
| CP42 | Auditoría | Proveedor genera evento | — | Pendiente |
| CP43 | Auditoría | Filtrar tabla | — | Pendiente |
| CP44 | Auditoría | Buscar usuario y paginar | — | Pendiente |
| CP45 | Interfaz | Menú activo | — | Pendiente |
| CP46 | Interfaz | Escritorio | — | Pendiente |
| CP47 | Interfaz | Móvil | — | Pendiente |
| CP48 | Interfaz | Navegación teclado | — | Pendiente |
| CP49 | Interfaz | Sin registros | — | Pendiente |
| CP50 | Interfaz | Error de red visible | — | Pendiente |
| CP51 | Rendimiento | Lectura inventario p95 objetivo 500 ms | — | Pendiente |
| CP52 | Rendimiento | 10 usuarios concurrentes | — | Pendiente |
| CP53 | Rendimiento | 50 usuarios concurrentes | — | Pendiente |
| CP54 | Rendimiento | Salida simultánea sin stock negativo | — | Pendiente |
| CP55 | Rendimiento | Recuperación tras interrupción | — | Pendiente |