import test from 'node:test'
import assert from 'node:assert/strict'
import { planificarSalida } from '../lib/fefo.js'
import { puedeEscribirInventario, veAlertas, MENU } from '../lib/roles.js'
const lotes = [{ id: 'B', cantidad: 10, vence: '2030-06-01' }, { id: 'A', cantidad: 5, vence: '2030-01-01' }, { id: 'X', cantidad: 9, vence: '2000-01-01' }]
test('FEFO consume primero el lote que vence antes', () => assert.deepEqual(planificarSalida(lotes, 8, '2026-01-01'), [{ lote: 'A', tomar: 5 }, { lote: 'B', tomar: 3 }]))
test('ignora lotes vencidos', () => assert.throws(() => planificarSalida(lotes, 16, '2026-01-01'), /Stock insuficiente/))
test('rechaza cantidad no positiva', () => assert.throws(() => planificarSalida(lotes, 0), /mayor a 0/))
test('permisos por rol', () => {
  assert.equal(puedeEscribirInventario('bodega'), true); assert.equal(puedeEscribirInventario('auditor'), false)
  assert.equal(veAlertas('auditor'), false); assert.equal(MENU.bodega.length, 2)
})

test('rechaza fracciones, NaN e infinito', () => { for (const n of [1.5, NaN, Infinity]) assert.throws(() => planificarSalida(lotes,n), /mayor a 0/) })
test('desempata por id y no muta lotes', () => { const l=[{id:'B',cantidad:1,vence:'2030-01-01'},{id:'A',cantidad:1,vence:'2030-01-01'}]; assert.deepEqual(planificarSalida(l,1,'2026-01-01'),[{lote:'A',tomar:1}]); assert.equal(l[0].id,'B') })
