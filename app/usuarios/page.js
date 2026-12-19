'use client'
import { useEffect, useState } from 'react'
import Shell from '@/components/Shell'
import { Search, Pager } from '@/components/TableTools'
import { filtrar, paginar } from '@/lib/table'
import { supabase } from '@/lib/supabase'
import { ROLES } from '@/lib/roles'
function Usuarios() {
  const [rows, setRows] = useState([]); const [msg,setMsg] = useState('')
  const [query,setQuery]=useState(''); const [page,setPage]=useState(1); const filtered=filtrar(rows,['email','rol'],query); const view=paginar(filtered,page)
  const cargar = async () => { const { data,error } = await supabase.from('usuarios').select('*').order('email'); if(error) setMsg(error.message); setRows(data || []) }
  useEffect(() => { cargar() }, [])
  const cambiar = async (id, campo, valor) => { const {error} = await supabase.from('usuarios').update({ [campo]: valor }).eq('id', id); setMsg(error ? error.message : 'Usuario actualizado'); cargar() }
  return <section><h2>Usuarios y roles</h2><Search value={query} onChange={v=>{setQuery(v);setPage(1)}} label="Buscar correo o rol"/>{msg && <p role="status">{msg}</p>}<div className="wrap"><table><thead><tr><th>Correo</th><th>Rol</th><th>Activo</th></tr></thead>
    <tbody>{view.rows.map(u => <tr key={u.id}><td>{u.email}</td>
      <td><select value={u.rol} onChange={e => cambiar(u.id, 'rol', e.target.value)}>{ROLES.map(r => <option key={r}>{r}</option>)}</select></td>
      <td><input type="checkbox" checked={u.activo} onChange={e => cambiar(u.id, 'activo', e.target.checked)} /></td></tr>)}</tbody></table></div><Pager page={view} onPage={setPage} count={filtered.length}/></section>
}
export default function Page() { return <Shell>{p => (p.rol === 'admin' ? <Usuarios /> : <p>Solo el administrador gestiona usuarios.</p>)}</Shell> }
