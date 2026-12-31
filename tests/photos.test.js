import test from 'node:test'
import assert from 'node:assert/strict'
import {jpegForDecode} from '../photos.js'

const jpeg = bytes => new File([Uint8Array.from(bytes)], 'movil.JPEG', {type:'image/jpeg'})
const read = async file => Array.from(new Uint8Array(await file.arrayBuffer()))

test('Al JPEG sin cierre se le añade el marcador una sola vez y se conserva el original',async()=>{
  const original=[0xff,0xd8,0xff,0xe0,0x0a,0x01,0xd5]
  const file=jpeg(original)
  const ready=await jpegForDecode(file)
  assert.equal(ready.type,'image/jpeg')
  assert.deepEqual(await read(ready),[...original,0xff,0xd9])
  assert.deepEqual(await read(file),original)
  assert.equal(await jpegForDecode(ready),ready)
})

test('Conserva intactos los JPEG completos y los demás formatos',async()=>{
  for(const file of [jpeg([0xff,0xd8,0xff,0xe0,0xff,0xd9]),jpeg([1,2,3,4]),jpeg([]),new Blob(['png'],{type:'image/png'})]){
    assert.equal(await jpegForDecode(file),file)
  }
})
