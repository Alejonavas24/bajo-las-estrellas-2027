import test from 'node:test'
import assert from 'node:assert/strict'
import {duration,music,spotifyTrack,whatsApp,validate} from '../logic.js'
import {release,phase,guestPayload} from '../supabase/functions/regalo-2027/time.mjs'

const chapter={id:'1',title:'Un día',letter:'Recuerdo',photos:['foto.webp']}
const finale={song:'https://youtu.be/demo',phone:'3000000000',message:'Otro beso'}
const sample={chapters:[{...chapter,privateField:'interno'}],...finale,draft:'interno'}

test('Antes de las doce se entregan solo los capítulos, sin ningún campo del final',()=>{
  const now=release-1
  assert.deepEqual(guestPayload(sample,now,'read'),{
    now,release,state:'locked',story:{chapters:[chapter]}
  })
  assert.deepEqual(guestPayload(sample,now,'finale'),{now,release,state:'locked'})
  assert.equal(guestPayload(sample,NaN,'read').story.phone,undefined)
})
test('A medianoche se pueden solicitar los enlaces sin volver a descargar las fotos',()=>{
  assert.deepEqual(guestPayload(sample,release,'finale'),{
    now:release,release,state:'open',finale
  })
  assert.deepEqual(guestPayload(sample,release+1,'read').story,{chapters:[chapter],...finale})
})
test('Sin capítulos no se entrega el borrador ni sus enlaces',()=>{
  for (const action of ['read','finale']) {
    assert.deepEqual(guestPayload({...sample,chapters:[]},release,action),{now:release,release,state:'empty'})
  }
})

test('La hora de Colombia pasa a 2027 a las 05:00 UTC',()=>{
  assert.equal(new Date(release).toISOString(),'2027-01-01T05:00:00.000Z')
  assert.equal(phase(release-1),'locked')
  assert.equal(phase(release),'open')
  assert.equal(phase(release+180000),'open')
  assert.equal(phase(NaN),'locked')
})
test('Los segundos se redondean hacia arriba hasta llegar a la hora',()=>{
  assert.deepEqual(duration(1),['00','00','00','01'])
  assert.deepEqual(duration(0),['00','00','00','00'])
  assert.deepEqual(duration(-1),['00','00','00','00'])
  assert.deepEqual(duration(3661000),['00','01','01','01'])
})
test('Solo se abren enlaces HTTPS de Spotify o YouTube',()=>{
  for(const url of ['https://open.spotify.com/intl-es/track/prueba','https://youtu.be/prueba','https://music.youtube.com/watch?v=prueba','https://www.youtube.com/watch?v=prueba']) assert.equal(music(url),url)
  for(const url of ['javascript:void(0)','https://youtu.be.example.org/prueba','https://example.org','https://user@youtube.com/watch?v=prueba','https://youtube.com/']) assert.equal(music(url),'')
})
test('El reproductor y su botón solo reciben el identificador de la canción',()=>{
  const id='abc123DEF456ghi789JKL0'
  const href='https://open.spotify.com/track/'+id
  const embed='https://open.spotify.com/embed/track/'+id
  for(const url of [href,embed+'/',href+'?si=privado#dato','https://open.spotify.com/intl-es/track/'+id+'?utm_source=share']){
    assert.deepEqual(spotifyTrack(url),{href,embed})
  }
})
test('El reproductor excluye otros dominios, enlaces cortos, listas y rutas inválidas',()=>{
  for(const url of ['','https://spotify.link/demo','https://youtu.be/demo','https://open.spotify.com/playlist/abc',
    'http://open.spotify.com/track/demo','https://open.spotify.com.ejemplo.org/track/demo',
    'https://usuario@open.spotify.com/track/demo','https://open.spotify.com:1234/track/demo',
    'https://open.spotify.com/track/demo%2Fextra','https://open.spotify.com/track/demo/extra']) {
    assert.equal(spotifyTrack(url),null)
  }
})
test('El cupón se puede volver a usar y conserva el texto',()=>{
  const message='Mi beso & otro más ❤️'
  const url=whatsApp('+57 300 000 0000',message)
  assert.equal(url,whatsApp('3000000000',message))
  assert.equal(new URL(url).hostname,'wa.me')
  assert.equal(new URL(url).searchParams.get('text'),message)
  assert.equal(whatsApp('',message),'')
  assert.equal(whatsApp('abc',message),'')
})
test('Se pueden guardar capítulos incompletos, pero no enlaces externos ajenos al regalo',()=>{
  assert.doesNotThrow(()=>validate({chapters:[],phone:'',song:''}))
  assert.throws(()=>validate({chapters:[],phone:'',song:'https://invalid.example'}))
})
