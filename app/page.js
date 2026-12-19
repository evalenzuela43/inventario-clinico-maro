'use client'
import { useCallback, useEffect, useState } from 'react'
import Shell from '@/components/Shell'
import { Search, Pager } from '@/components/TableTools'
import { filtrar, paginar } from '@/lib/table'
import { supabase } from '@/lib/supabase'
import { puedeEscribirInventario, veAlertas } from '@/lib/roles'

function Inventario({ perfil }) {
  const [stock, setStock] = useState([]); const [alertas, setAlertas] = useState([]); const [msg, setMsg] = useState(null); const [kpi, setKpi] = useState(null); const [mermas, setMermas] = useState([])
  const [query,setQuery]=useState(""); const [page,setPage]=useState(1); const [critico,setCritico]=useState(false)
  const filtered=filtrar(stock,["sku","nombre"],query).filter(s=>!critico || Number(s.stock)<=Number(s.umbral_minimo)); const view=paginar(filtered,page)
  const escribe = puedeEscribirInventario(perfil.rol), alertasOk = veAlertas(perfil.rol)
  const cargar = useCallback(async () => {
    const { data, error } = await supabase.from('v_stock').select('*').order('nombre'); if (error) setMsg({t: error.message, err: true}); setStock(data || [])
    const k = await supabase.from('v_kpi').select('*').single(); if(k.error) setMsg({t:k.error.message,err:true}); setKpi(k.data)
    const m = await supabase.from('v_mermas').select('*'); if(m.error) setMsg({t:m.error.message,err:true}); setMermas(m.data || [])
    if (alertasOk) { const r = await supabase.from('alertas').select('*, insumos(nombre)').eq('estado', 'pendiente').order('fecha', { ascending: false }); if(r.error) setMsg({t:r.error.message,err:true}); setAlertas(r.data || []) }
  }, [alertasOk])
  useEffect(() => {
    cargar()
    const ch = supabase.channel('inv').on('postgres_changes', { event: '*', schema: 'public', table: 'lotes' }, cargar)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'alertas' }, cargar).subscribe()
    return () => { supabase.removeChannel(ch) }
  }, [cargar])
  const ok = (t) => setMsg({ t }), fail = (e) => setMsg({ t: e.message, err: true })
  async function accion(e, fn, exito) { e.preventDefault(); const form=e.currentTarget; if(form.dataset.busy) return; const f=Object.fromEntries(new FormData(form)); form.dataset.busy='1'; const buttons=[...form.querySelectorAll('button')]; buttons.forEach(b=>b.disabled=true); try { const {error}=await fn(f); if(error) return fail(error); ok(exito); form.reset(); await cargar() } catch(error){fail(error)} finally {delete form.dataset.busy;buttons.forEach(b=>b.disabled=false)} }
  const opts = stock.map(s => <option key={s.id} value={s.id}>{s.sku} — {s.nombre}</option>)
  return (<>
    {msg && <p className={'msg' + (msg.err ? ' err' : '')} role="status">{msg.t}</p>}
    {kpi && <section><h2>Resumen</h2><div className="kpis">{[['Insumos registrados',kpi.total_insumos],['Stock bajo',kpi.bajo_minimo],['Por vencer (30 días)',kpi.por_vencer],['Unidades vencidas',kpi.unidades_vencidas]].map(([label,value])=><article key={label}><span>{label}</span><strong>{value}</strong></article>)}</div><h3>Insumos en o bajo mínimo</h3><progress aria-label="Proporción de insumos bajo mínimo" value={kpi.bajo_minimo} max={Math.max(1,kpi.total_insumos)}/><p>{kpi.bajo_minimo} de {kpi.total_insumos} insumos</p>
      {mermas.length > 0 && <div className="wrap"><table><thead><tr><th>Merma: insumo</th><th>Lote</th><th>Venció</th><th>Unidades</th></tr></thead>
        <tbody>{mermas.map(m => <tr key={m.sku + m.numero_lote}><td>{m.nombre}</td><td>{m.numero_lote}</td><td>{m.fecha_vencimiento}</td><td>{m.cantidad_actual}</td></tr>)}</tbody></table></div>}</section>}
    <section><h2>Stock actual</h2><Search value={query} onChange={v=>{setQuery(v);setPage(1)}} label="Buscar por SKU o insumo"><label><input type="checkbox" checked={critico} onChange={e=>{setCritico(e.target.checked);setPage(1)}}/> Solo stock crítico</label></Search><div className="wrap"><table>
      <thead><tr><th>SKU</th><th>Insumo</th><th>Stock</th><th>Mínimo</th><th>Próximo vencimiento</th></tr></thead>
      <tbody>{view.rows.map(s => <tr key={s.id} className={s.stock <= s.umbral_minimo ? 'low' : ''}>
        <td>{s.sku}</td><td>{s.nombre}</td><td>{s.stock}</td><td>{s.umbral_minimo}</td><td>{s.prox_venc || '—'}</td></tr>)}
        {!filtered.length && <tr><td colSpan="5" className="muted">Aún no hay insumos. {escribe ? 'Crea el primero abajo.' : ''}</td></tr>}</tbody></table></div>
      <Pager page={view} onPage={setPage} count={filtered.length}/><p className="muted">Las filas resaltadas están en o bajo el stock mínimo. La tabla se actualiza sola.</p></section>
    {alertasOk && <section><h2>Alertas pendientes</h2>
      <button onClick={async () => { const { data, error } = await supabase.rpc('generar_alertas'); error ? fail(error) : ok(`${data} alertas nuevas`) ; cargar() }}>Revisar alertas ahora</button>
      <ul>{alertas.map(a => <li key={a.id}>{a.tipo === 'stock_minimo' ? 'Stock bajo' : 'Lote por vencer'}: {a.insumos?.nombre}{' '}
        <button className="ghost" style={{ color: '#0f6e6e', borderColor: '#0f6e6e' }} onClick={async () => { const { error } = await supabase.from('alertas').update({ estado: 'atendida' }).eq('id', a.id); if (error) return fail(error); cargar() }}>Marcar atendida</button></li>)}
        {!alertas.length && <li className="muted">Sin alertas pendientes.</li>}</ul></section>}
    {escribe && <div className="grid2">
      <section><h2>Ingresar lote</h2><form onSubmit={e => accion(e, f => supabase.rpc('registrar_ingreso', { p_insumo: f.insumo, p_numero: f.numero, p_venc: f.venc, p_cantidad: +f.cantidad }), 'Lote ingresado')}>
        <label>Insumo<select name="insumo" required>{opts}</select></label><label>N° de lote<input name="numero" required /></label>
        <label>Vence<input name="venc" type="date" required /></label><label>Cantidad<input name="cantidad" type="number" min="1" required /></label><button>Ingresar lote</button></form></section>
      <section><h2>Registrar salida (FEFO)</h2><form onSubmit={e => accion(e, f => supabase.rpc('registrar_salida', { p_insumo: f.insumo, p_cantidad: +f.cantidad, p_just: f.just }), 'Salida registrada')}>
        <label>Insumo<select name="insumo" required>{opts}</select></label><label>Cantidad<input name="cantidad" type="number" min="1" required /></label>
        <label>Motivo<input name="just" required /></label><button>Registrar salida</button></form>
        <p className="muted">Descuenta primero del lote que vence antes.</p></section>
      <section><h2>Nuevo insumo</h2><form onSubmit={e => accion(e, f => supabase.from('insumos').insert({ sku: f.sku, nombre: f.nombre, categoria: f.categoria, umbral_minimo: +f.min, umbral_reorden: +f.reorden }), 'Insumo creado')}>
        <label>SKU<input name="sku" required /></label><label>Nombre<input name="nombre" required /></label><label>Categoría<input name="categoria" /></label>
        <label>Mínimo<input name="min" type="number" min="0" defaultValue="0" /></label><label>Reorden<input name="reorden" type="number" min="0" defaultValue="0" /></label><button>Crear insumo</button></form></section></div>}
  </>)
}
export default function Page() { return <Shell>{p => <Inventario perfil={p} />}</Shell> }
