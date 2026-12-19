'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '@/lib/useAuth'
import { supabase } from '@/lib/supabase'
import { MENU, requiereMfa } from '@/lib/roles'
export default function Shell({ children, exentoMfa = false }) {
  const perfil = useAuth(); const router = useRouter(); const path = usePathname()
  if (!perfil) return <p className="muted pad">Cargando…</p>
  const bloqueado = !exentoMfa && requiereMfa(perfil.rol) && perfil.aal !== 'aal2'
  return (<>
    <a className="skip-link" href="#contenido">Saltar al contenido</a><header className="top">
      <strong>Clínica Dental Maró<small>Inventario clínico · Temuco</small></strong>
      <nav>{(MENU[perfil.rol] || []).map(([h, t]) => <Link key={h} href={h} aria-current={path === h ? "page" : undefined}>{t}</Link>)}</nav>
      <span className="muted">{perfil.nombre} ({perfil.rol})</span>
      <button className="ghost" onClick={async () => { await supabase.auth.signOut(); router.replace('/login') }}>Cerrar sesión</button>
    </header>
    <main id="contenido"><div className="page-heading"><span>GESTIÓN CLÍNICA / {(MENU[perfil.rol] || []).find(([h]) => h === path)?.[1] || "Sistema"}</span><h1>{(MENU[perfil.rol] || []).find(([h]) => h === path)?.[1] || "Sistema"}</h1><p>Control y trazabilidad de operaciones</p></div>{bloqueado
      ? <section><h2>Verificación en dos pasos requerida</h2>
          <p>Tu rol exige un segundo factor. {perfil.aalSiguiente === 'aal2' ? 'Cierra sesión e ingresa con tu código.' : <>Actívalo en <Link href="/seguridad">Seguridad</Link>.</>}</p></section>
      : children(perfil)}</main>
  </>)
}
