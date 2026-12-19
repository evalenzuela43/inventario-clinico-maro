import test from 'node:test'
import assert from 'node:assert/strict'
import { filtrar,paginar } from '../lib/table.js'
const rows=[{sku:'A1',nombre:'Algodón'},{sku:'B2',nombre:'Guantes'},{sku:'C3',nombre:null}]
test('busca sin acentos',()=>assert.deepEqual(filtrar(rows,['nombre'],'algodon'),[rows[0]]))
test('busca por SKU sin distinguir mayúsculas',()=>assert.deepEqual(filtrar(rows,['sku'],'b2'),[rows[1]]))
test('búsqueda vacía mantiene registros',()=>assert.deepEqual(filtrar(rows,['nombre'],'  '),rows))
test('campo nulo no provoca excepción',()=>assert.deepEqual(filtrar(rows,['nombre'],'x'),[]))
test('paginación divide los registros',()=>assert.deepEqual(paginar(rows,2,2),{rows:[rows[2]],current:2,total:2}))
test('paginación ajusta página fuera de rango',()=>assert.equal(paginar(rows,99,2).current,2))
test('paginación sin filas',()=>assert.deepEqual(paginar([],1),{rows:[],current:1,total:1}))
