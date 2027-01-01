import {createClient} from '@supabase/supabase-js'
import {mountAccess} from './access.js'
import {mountAdmin} from './admin.js'
import {validate,uniquePaths} from './logic.js'
import {decodePhoto} from './photos.js'

const bucket='estrellas-2027',table='estrellas_2027'
const publicURL=import.meta.env.VITE_PUBLIC_URL || 'https://alejonavas24.github.io/bajo-las-estrellas-2027/'

async function reduce(file) {
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>20*1024*1024)throw Error('Elige una foto JPG, PNG o WebP de hasta 20 MB.')
  const bitmap=await decodePhoto(file)
  try{
    const canvas=document.createElement('canvas')
    const width=bitmap.naturalWidth||bitmap.width
    const height=bitmap.naturalHeight||bitmap.height
    const ratio=Math.min(1,1920/Math.max(width,height))
    canvas.width=Math.max(1,Math.round(width*ratio))
    canvas.height=Math.max(1,Math.round(height*ratio))
    const ctx=canvas.getContext('2d')
    ctx.drawImage(bitmap,0,0,canvas.width,canvas.height)
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',0.87))
    if(!blob||blob.size>8388608)throw Error('Prueba con una foto más pequeña.')
    return blob
  } finally {bitmap.close?.()}
}

export async function start(root,activation,{base,publicKey,gate,story,previewFinal}){
  const supa=createClient(base,publicKey,{auth:{detectSessionInUrl:false,storageKey:'estrellas-autor-2027'}})
  const storage=supa.storage.from(bucket)
  const panelRoute=()=>history.replaceState(null,'',location.pathname+'#admin')
  const read=async()=>{
    const {data,error}=await supa.from(table).select('story,invitation,revision').eq('id',1).maybeSingle()
    if(error)throw Error('No se pudo cargar tu historia. Revisa la conexión.')
    if(!data)throw Error('Este usuario no está autorizado para editar el regalo.')
    return data
  }
  function login(){
    mountAccess(root,{activate:!!activation,previewFinal,submit:async(user,password)=>{
      if(activation){
        try{await gate('activate',{token:activation,user,password})}
        catch(e){
          if(e.status===403)throw Error('Ese enlace ya se utilizó o no es válido. Abre el panel de inicio de sesión.')
          if(e.status===409)throw Error('Elige otro usuario o revisa tu contraseña.')
          throw Error('No se pudo crear el acceso. Verifica tu conexión o vuelve a iniciar sesión.')
        }
        activation=null;panelRoute()
      }
      const {error}=await supa.auth.signInWithPassword({email:user+'@autor.estrellas.example.com',password})
      if(error)throw Error(error.status===429?'Demasiados intentos. Espera un momento.':'No se pudo entrar. Revisa tu usuario y contraseña.')
      const row=await read()
      panel(row)
    }})
  }
  function panel(row){
    if(!previewFinal)panelRoute()
    const cache=new Map()
    const uploads=new Set()
    const photoUrl=async path=>{
      if(cache.get(path)?.end>Date.now())return cache.get(path).url
      const {data,error}=await storage.createSignedUrl(path,3600)
      if(error)throw Error('No se pudo cargar la foto.')
      cache.set(path,{url:data.signedUrl,end:Date.now()+3300000})
      return data.signedUrl
    }
    let dispose
    dispose=mountAdmin(root,{
      data:row.story,hasSaved:row.revision>0,photoUrl,previewFinal,
      invitation:()=>publicURL+'#regalo='+row.invitation,
      upload:async file=>{
        const blob=await reduce(file)
        const path=crypto.randomUUID()+(blob.type==='image/webp'?'.webp':'.png')
        const {error}=await storage.upload(path,blob,{contentType:blob.type,upsert:false})
        if(error)throw Error('No se pudo subir la imagen. Revisa tu conexión y tu sesión.')
        uploads.add(path)
        return path
      },
      save:async data=>{
        validate(data)
        const {data:updated,error}=await supa.from(table).update({story:data,revision:row.revision+1})
          .eq('id',1).eq('revision',row.revision).select('revision').maybeSingle()
        if(error)throw Error('No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.')
        if(!updated)throw Error('Tu sesión caducó o hay cambios en otra pestaña. Copia tu texto y vuelve a entrar.')
        const keep=new Set(uniquePaths(data))
        const previous=new Set([...uniquePaths(row.story),...uploads])
        row.story=data;row.revision=updated.revision
        uploads.clear()
        const removed=[...previous].filter(p=>!keep.has(p))
        if(removed.length){
          const result=await storage.remove(removed).catch(()=>null)
          if(!result || result.error){
            removed.forEach(path=>uploads.add(path))
            return 'Historia guardada. Algunas fotos quedaron en el almacenamiento privado. Vuelve a guardar para reintentar.'
          }
          removed.forEach(path=>cache.delete(path))
        }
      },
      preview:async (data,startAtFinal=false)=>{
        const overlay=document.createElement('dialog')
        overlay.className='preview-shell';overlay.setAttribute('aria-label','Vista previa privada')
        overlay.innerHTML='<button type="button" class="preview-close" aria-label="Cerrar vista previa" title="Volver al panel">×</button><div class="preview-content"></div>'
        document.body.append(overlay)
        overlay.querySelector('button').onclick=()=>overlay.close()
        let clean
        overlay.onclose=()=>{clean?.();overlay.remove();if(previewFinal)panelRoute()}
        overlay.showModal()
        try{clean=await story(overlay.querySelector('.preview-content'),data,photoUrl,{preview:true,startAtFinal})}
        catch{overlay.close();throw Error('No se pudo abrir la vista previa.')}
      },
      logout:async()=>{
        dispose?.()
        await supa.auth.signOut({scope:'local'})
        location.replace(location.pathname+'#admin')
        location.reload()
      }
    })
  }
  if(!activation && (await supa.auth.getSession()).data.session){
    try { const row=await read();panel(row);return } catch {}
  }
  login()
}
