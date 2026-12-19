'use client'
export function Search({value,onChange,label='Buscar registros',children}) {
 return <div className="table-tools"><label>{label}<input type="search" value={value} onChange={e=>onChange(e.target.value)} placeholder="Escribe para buscar…"/></label>{children}</div>
}
export function Pager({page,onPage,count}) {
 return <div className="pagination"><span className="muted">{count} resultados · Página {page.current} de {page.total}</span><button className="ghost" disabled={page.current<=1} onClick={()=>onPage(page.current-1)}>Anterior</button><button className="ghost" disabled={page.current>=page.total} onClick={()=>onPage(page.current+1)}>Siguiente</button></div>
}
