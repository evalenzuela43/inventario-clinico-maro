'use client'
import { useEffect, useState, useRef } from 'react'
import Link from 'next/link'
import Shell from '@/components/Shell'
import { supabase } from '@/lib/supabase'
import { MENU, requiereMfa } from '@/lib/roles'
import './seguridad.css'

function Centro({ perfil }) {
  const [estado,setEstado] = useState(null), [enr,setEnr] = useState(null), [msg,setMsg] = useState(null), [busy,setBusy] = useState(false)
  const [logs,setLogs] = useState(null), [logError,setLogError] = useState(false), [nonce,setNonce] = useState(false)
  const lock = useRef(false)
  const obligatorio = requiereMfa(perfil.rol)
  async function cargar() {
    const [u,f,a] = await Promise.all([supabase.auth.getUser(),supabase.auth.mfa.listFactors(),supabase.auth.mfa.getAuthenticatorAssuranceLevel()])
    if(u.error || f.error || a.error) throw new Error('No se pudo consultar la seguridad de la cuenta.')
    setEstado({ user:u.data.user, factors:f.data.all || [], aal:a.data.currentLevel })
  }
  async function run(fn) {
    if(lock.current) return
    lock.current=true; setBusy(true); setMsg(null)
    try { await fn() } catch(e) { setMsg({error:true,text:e.message || 'No se pudo completar la operación.'}) }
    finally { lock.current=false; setBusy(false) }
  }
  useEffect(()=>{ run(cargar) },[])
  const activos=estado?.factors.filter(f=>f.status==='verified') || []
  const pendientes=estado?.factors.filter(f=>f.status==='unverified' && f.factor_type==='totp') || []
  const permitido=!!estado && ((!obligatorio && !activos.length) || estado.aal==='aal2')
  const supervisor=permitido && ['admin','auditor'].includes(perfil.rol)
  const ok=text=>setMsg({error:false,text})
  function check(r,text) { if(r.error) throw new Error(text); return r.data }
  async function limpiar() {
    const lista=check(await supabase.auth.mfa.listFactors(),'No se pudieron consultar los factores.')
    for(const f of lista.all.filter(f=>f.status==='unverified' && f.factor_type==='totp')) check(await supabase.auth.mfa.unenroll({factorId:f.id}),'No se pudo cancelar la configuración pendiente.')
    setEnr(null); await cargar()
  }
  async function activar() {
    await limpiar()
    const data=check(await supabase.auth.mfa.enroll({factorType:'totp',friendlyName:`Inventario-${Date.now()}`}),'No se pudo generar el QR. Revisa la configuración MFA de Supabase.')
    setEnr(data); await cargar()
  }
  async function verificar(e,id,nuevo) {
    e.preventDefault(); const form=e.currentTarget; const code=String(new FormData(form).get('code')).trim()
    await run(async()=>{
      if(!/^\d{6}$/.test(code)) throw new Error('Ingresa seis dígitos.')
      check(await supabase.auth.mfa.challengeAndVerify({factorId:id,code}),'Código inválido o vencido. Espera un código nuevo y vuelve a intentarlo sin escanear otro QR.')
      form.reset(); if(nuevo) setEnr(null); await cargar(); ok('Identidad verificada correctamente.')
    })
  }
  async function password(e) {
    e.preventDefault(); const form=e.currentTarget; const f=new FormData(form)
    await run(async()=>{
      if(!permitido) throw new Error('Verifica tu identidad primero.')
      const p=String(f.get('password')); if(p.length<12 || p!==f.get('confirm')) throw new Error('Usa al menos 12 caracteres y confirma la misma contraseña.')
      const r=await supabase.auth.updateUser({password:p,...(nonce?{nonce:String(f.get('nonce'))}:{})})
      if(r.error) { if(r.error.code==='reauthentication_needed') { setNonce(true); throw new Error('Solicita el código de confirmación por correo antes de continuar.') } throw new Error('No se pudo cambiar la contraseña. Revisa los requisitos o vuelve a iniciar sesión.') }
      setNonce(false); form.reset(); ok('Contraseña actualizada. Puedes cerrar las demás sesiones.')
    })
  }
  async function actividad() {
    const r=await supabase.rpc('security_auth_activity')
    if(r.error){setLogError(true);setLogs(null);return}
    setLogError(false);setLogs(r.data || [])
  }
  function exportar() {
    const blob=new Blob([JSON.stringify(logs,null,2)],{type:'application/json'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='actividad-seguridad.json'; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000)
  }
  return <div className="security-center">
    <section className="security-heading"><h1>Centro de seguridad</h1><p>Protección de la cuenta, control de accesos y actividad del sistema.</p><button className="ghost" disabled={busy} onClick={()=>run(cargar)}>Actualizar estado</button></section>
    <div className="security-kpis">{[['Verificación MFA',estado?(activos.length?'Configurada':'Sin configurar'):'Sin consultar'],['Sesión actual',estado?.aal==='aal2'?'Verificada (AAL2)':estado?.aal==='aal1'?'Contraseña (AAL1)':'Sin consultar'],['Rol',perfil.rol],['Configuraciones pendientes',estado?pendientes.length:'—']].map(([k,v])=><article key={k}><span>{k}</span><strong>{v}</strong></article>)}</div>
    {msg && <p role={msg.error?'alert':'status'} className={'msg '+(msg.error?'err':'')}>{msg.text}</p>}
    <div className="security-grid">
    <section><h2>Verificación en dos pasos</h2><p>{obligatorio?'Obligatoria para tu rol.':'Recomendada para proteger tu cuenta.'}</p>
      {estado && pendientes.length>0 && !enr && <p className="msg err">Hay una configuración sin verificar. Puedes reiniciarla sin eliminar los factores activos.</p>}
      {estado && !enr && (!activos.length || permitido) && <button disabled={busy} onClick={()=>run(activar)}>{pendientes.length?'Reiniciar configuración':activos.length?'Agregar autenticador':'Activar verificación en dos pasos'}</button>}
      {enr && <div className="security-flow"><p>Escanea este QR con tu autenticador. El código cambia aproximadamente cada 30 segundos.</p><img src={enr.totp.qr_code} alt="QR de configuración MFA" width="180" height="180"/><details><summary>Clave manual</summary><code className="security-secret">{enr.totp.secret}</code></details><form onSubmit={e=>verificar(e,enr.id,true)}><label>Código de seis dígitos<input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required/></label><button disabled={busy}>Verificar</button></form><button className="ghost" disabled={busy} onClick={()=>run(limpiar)}>Cancelar configuración</button></div>}
      {activos.map(f=><div className="security-factor" key={f.id}><p><strong>{f.friendly_name || 'Autenticador'}</strong> · {f.factor_type} · Verificado</p>{estado.aal!=='aal2' && f.factor_type==='totp' && <form onSubmit={e=>verificar(e,f.id,false)}><label>Código actual<input name="code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" required/></label><button disabled={busy}>Verificar sesión</button></form>}{permitido && f.factor_type==='totp' && (!obligatorio || activos.length>1) && <button className="ghost" disabled={busy} onClick={()=>{if(confirm('¿Retirar este autenticador?'))run(async()=>{const l=check(await supabase.auth.mfa.listFactors(),'No se pudieron consultar los factores.');if(obligatorio && l.all.filter(x=>x.status==='verified').length<=1)throw new Error('Tu rol requiere al menos un factor verificado.');check(await supabase.auth.mfa.unenroll({factorId:f.id}),'No se pudo retirar el autenticador.');await cargar();ok('Autenticador retirado.')})}}>Retirar autenticador</button>}</div>)}
    </section>
    <section><h2>Contraseña</h2><p>Cambia tu contraseña sin modificar tu cuenta.</p>{!permitido?<p>Verifica tu sesión para continuar.</p>:<form className="security-flow" onSubmit={password}><label>Nueva contraseña<input name="password" type="password" autoComplete="new-password" minLength={12} required/></label><label>Confirmar contraseña<input name="confirm" type="password" autoComplete="new-password" minLength={12} required/></label>{nonce && <><button type="button" disabled={busy} onClick={()=>run(async()=>{check(await supabase.auth.reauthenticate(),'No se pudo enviar el código.');ok('Revisa tu correo.')})}>Enviar código al correo</button><label>Código de confirmación<input name="nonce" required autoComplete="one-time-code"/></label></>}<button disabled={busy}>Cambiar contraseña</button></form>}</section>
    <section><h2>Sesiones y acceso</h2><p>Correo: {estado?.user.email || 'Sin consultar'}</p><p>Último inicio de sesión: {estado?.user.last_sign_in_at?new Date(estado.user.last_sign_in_at).toLocaleString('es-CL'):'No disponible'}</p><p className="muted">La revocación invalida los tokens de renovación; los tokens de acceso ya emitidos pueden durar hasta su vencimiento.</p><div className="security-actions"><button disabled={busy||!permitido} onClick={()=>{if(confirm('¿Cerrar las demás sesiones?'))run(async()=>{check(await supabase.auth.signOut({scope:'others'}),'No se pudieron cerrar las sesiones.');ok('Las demás sesiones fueron revocadas.')})}}>Cerrar otras sesiones</button><button className="ghost" disabled={busy} onClick={()=>{if(confirm('¿Cerrar todas las sesiones, incluida esta?'))run(async()=>{check(await supabase.auth.signOut({scope:'global'}),'No se pudieron cerrar las sesiones.');location.assign('/login')})}}>Cerrar todas</button></div></section>
    <section><h2>Permisos y alertas</h2><p>Rol asignado: <strong>{perfil.rol}</strong>. Secciones habilitadas por la interfaz:</p><ul>{(MENU[perfil.rol]||[]).map(([url,n])=><li key={url}><Link href={url}>{n}</Link></li>)}</ul>{estado && !activos.length && <p className="msg err">MFA sin configurar.</p>}{estado && activos.length>0 && estado.aal!=='aal2' && <p className="msg err">Sesión sin segundo factor verificado.</p>}<p className="muted">El acceso efectivo depende de las políticas RLS del servidor. Los permisos no se modifican desde esta pantalla.</p></section>
    </div>
    <section><h2>Actividad de autenticación</h2><p>Eventos reales de Supabase, hasta 100 registros recientes. Vista personal.</p><div className="security-actions"><button disabled={busy||!permitido} onClick={()=>run(actividad)}>Consultar actividad</button>{logs!==null && permitido && <button className="ghost" onClick={exportar}>Exportar JSON</button>}{supervisor && <Link href="/auditoria">Abrir auditoría de operaciones</Link>}</div>{logError && <p className="msg err">Actividad no disponible. Comprueba que la migración 005 esté aplicada y que los registros de Auth estén habilitados.</p>}{logs!==null && permitido && <div className="wrap"><table><thead><tr><th>Fecha</th><th>Evento</th></tr></thead><tbody>{logs.map((r,i)=><tr key={i}><td>{new Date(r.fecha).toLocaleString('es-CL')}</td><td>{r.evento}</td></tr>)}</tbody></table>{!logs.length && <p>No hay registros disponibles en esta consulta.</p>}</div>}</section>
    {supervisor && <section><h2>Operación y mantenimiento</h2><p>Revisa los respaldos, las políticas de contraseña, los límites de autenticación y los eventos fallidos desde la consola de Supabase. Su estado no se puede verificar con la clave pública de esta aplicación.</p><a href="https://supabase.com/dashboard" target="_blank" rel="noreferrer">Abrir consola de Supabase</a></section>}
  </div>
}
export default function Page(){return <Shell exentoMfa>{perfil=><Centro perfil={perfil}/>}</Shell>}
