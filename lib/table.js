export function filtrar(rows, fields, query) {
 const norm = x => String(x ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 const q=norm(query).trim()
 return q ? rows.filter(row=>fields.some(field=>norm(row[field]).includes(q))) : rows
}
export function paginar(rows, page, size=15) {
 const total=Math.max(1,Math.ceil(rows.length/size))
 const current=Math.min(total,Math.max(1,page))
 return {rows:rows.slice((current-1)*size,current*size),current,total}
}
