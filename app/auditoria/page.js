'use client'
import { useEffect, useState } from 'react'
import Shell from '@/components/Shell'
import { Search, Pager } from '@/components/TableTools'
import { filtrar, paginar } from '@/lib/table'
import { supabase } from '@/lib/supabase'
function Aud() {
  const [rows, setRows] = useState([]); const [tabla, setTabla] = useState('')
  const [query,setQuery]=useState(''); const [page,setPage]=useState(1); const [errorMsg,setErrorMsg]=useState(''); const filtered=filtrar(rows,['usuario_id','accion','tabla_afectada','fecha'],query); const view=paginar(filtered,page)
  useEffect(() => { (async () => { let q = supabase.from('auditoria').select('*').order('fecha', { ascending: false }).limit(100)
    if (tabla) q = q.eq('tabla_afectada', tabla); const { data,error } = await q; setErrorMsg(error?.message || ""); setRows(data || []) })() }, [tabla])
  return <section><h2>Registro de auditoría</h2><p className="muted">Últimos 100 registros de la tabla seleccionada.</p>{errorMsg && <p role="alert" className="msg err">{errorMsg}</p>}<Search value={query} onChange={v=>{setQuery(v);setPage(1)}} label="Buscar usuario, acción o fecha"/>
    <label>Tabla<select value={tabla} onChange={e => {setTabla(e.target.value);setPage(1)}}><option value="">Todas</option>
      {['insumos', 'lotes', 'movimientos', 'alertas', 'usuarios', 'ordenes_compra','proveedores','precios_proveedor','ordenes_compra_detalle'].map(t => <option key={t}>{t}</option>)}</select></label>
    <div className="wrap"><table><thead><tr><th>Fecha</th><th>Tabla</th><th>Acción</th><th>Usuario</th><th>Detalle</th></tr></thead>
      <tbody>{view.rows.map(r => <tr key={r.id}><td>{new Date(r.fecha).toLocaleString('es-CL')}</td><td>{r.tabla_afectada}</td><td>{r.accion}</td>
        <td>{r.usuario_id?.slice(0, 8) || 'sistema'}</td><td><code>{JSON.stringify(r.datos_json).slice(0, 90)}</code></td></tr>)}</tbody></table></div><Pager page={view} onPage={setPage} count={filtered.length}/></section>
}
export default function Page() { return <Shell>{p => (['admin', 'auditor'].includes(p.rol) ? <Aud /> : <p>No tienes acceso a esta sección.</p>)}</Shell> }
