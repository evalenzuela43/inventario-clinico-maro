# Publicación en AWS Amplify Hosting
Arquitectura elegida: AWS para hosting; Supabase permanece como backend. No se ha creado infraestructura ni contratado servicios.
1. En Windows instala Node 22; abre la carpeta en VS Code y ejecuta `npm ci`.
2. Crea un proyecto Supabase de pruebas. Ejecuta SQL 001, 002, 003, 004 en ese orden; si ya tienes una base, verifica historial y aplica solo las pendientes tras respaldo. No ejecutar 001 otra vez sobre producción.
3. Copia `.env.example` a `.env.local`, completa URL y clave pública anon. Nunca expongas service role.
4. `npm test`, `npm run dev`; registra una cuenta, confirma correo. En SQL Editor activa el primer admin: `update public.usuarios set rol='admin', activo=true where email='TU_CORREO';`. Entra y activa TOTP desde Seguridad; vuelve a entrar si es necesario. Autoriza demás cuentas desde Usuarios.
5. Ejecuta `npm run build`. Si falla, corregir antes de publicar. Pruebas de integración: completar `.env.test` desde ejemplo (solo proyecto aislado), `node --env-file=.env.test tests/integracion.mjs`. No ejecutar en producción: crea y borra registros de QA.
6. Despliega funciones desde CLI Supabase mediante `npx supabase login`, `npx supabase link --project-ref TU_REF`, `npx supabase functions deploy orden-pdf`, `npx supabase functions deploy notificar`. Configura RESEND_API_KEY y MAIL_FROM como secretos, verifica dominio y destinatarios. Programación de notificaciones pendiente: configurar pg_cron/pg_net con secreto guardado en Vault, no SQL con claves literales.
7. Crea repositorio GitHub privado; sube contenido de esta carpeta sin `.env.local`, `.env.test`, node_modules o .next. `git init`, `git add .`, `git commit -m "Version candidata"`, vincula remoto.
8. En consola AWS, Amplify > crear aplicación > GitHub > repositorio y rama. Seleccionar runtime Node compatible, usar amplify.yml incluido; definir NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY en variables de entorno. Revisar precio, región y presupuesto antes de crear.
9. Desplegar y comprobar HTTPS, rutas, autenticación, MFA, PDF, alertas, permisos y funcionamiento desde celular. Configurar Site URL y redirect URLs de Supabase con URL real de Amplify. Guardar logs y capturas.
10. Si el proyecto exige backend también en AWS, esta arquitectura no cumple ese requisito: requiere migración de Auth, RLS/RPC, Storage y funciones o despliegue administrado de Supabase.

Referencias para verificar configuración vigente: https://docs.aws.amazon.com/amplify/latest/userguide/ ; https://supabase.com/docs ; https://owasp.org/www-project-application-security-verification-standard/
