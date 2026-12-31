import { mountSky } from './sky.js'
import { duration, music, whatsApp } from './logic.js'
import { release } from './supabase/functions/regalo-2027/time.mjs'

export const base = 'https://xmegousylpwnshbuncut.supabase.co'
export const publicKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
const root = document.querySelector('#app')
const fragment = new URLSearchParams(location.hash.slice(1))

export async function gate(action,params={}) {
  const res = await fetch(base+'/functions/v1/regalo-2027',{
    method:'POST',cache:'no-store',headers:{'Content-Type':'application/json',apikey:publicKey},
    body:JSON.stringify({action,...params}),signal:AbortSignal.timeout(15000)
  })
  if(!res.ok) throw Object.assign(Error('No se pudo completar la solicitud.'),{status:res.status})
  return res.json()
}

export async function story(container,data,photoUrl,preview=false){
  const {showStory} = await import('./story.js')
  const key='regalo-2027-pagina'
  let position=0
  if(!preview) try { position=Math.min(data.chapters.length,Math.max(0,Number(sessionStorage.getItem(key))||0)) } catch {}
  return showStory(container,{data,photoUrl,preview,position,
    songUrl:music(data.song),whatsappUrl:whatsApp(data.phone,data.message),
    onPosition:i=>{ if(!preview) try{sessionStorage.setItem(key,String(i))}catch{} }
  })
}

function wait(token) {
  const lock='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 1 1 8 0v3M12 15v2"/></svg>'
  root.innerHTML = '<main class="wait"><div class="sky" aria-hidden="true"></div><div class="center">'+
    '<div class="date"><i class="line"></i>1 de enero de 2027<i class="line"></i></div>'+
    '<h1>Para ti, <i>mi amor</i></h1>'+
    '<div class="digits" role="timer" aria-label="Tiempo para abrir el regalo"></div>'+
    '<button hidden type="button"></button><p class="notice" hidden role="status"></p></div>'+
    '<div class="foot">'+lock+'Se abre a medianoche</div></main>'
  const disposeSky = mountSky(root.querySelector('.sky'))
  const digits=root.querySelector('.digits'), title=root.querySelector('h1'), button=root.querySelector('button')
  const foot=root.querySelector('.foot'), notice=root.querySelector('.notice')
  let until=release, offset=Date.now()-performance.now(), synced=false, busy=false, opened=false
  let lastDay,units=[],previous=[],lastAttempt=0,failed=false,ended=false
  const remaining=()=>until-offset-performance.now()
  function display() {
    if(ended||opened) return
    const delta=remaining()
    if(delta<=0 && synced && !failed){
      digits.hidden=true
      foot.hidden=true
      button.textContent='Abrir mi regalo  ♡'
      button.hidden=false
      title.innerHTML='Feliz año, <i>mi amor</i>'
      opened=true
      return
    }
    const parts=duration(delta)
    const day=parts[0]!=='00'
    if(lastDay!==day) {
      lastDay=day;previous=[]
      const names=day?['Días','Horas','Minutos','Segundos']:['Horas','Minutos','Segundos']
      digits.innerHTML=names.map(label=>'<div><strong></strong><span>'+label+'</span></div>').join('<b aria-hidden="true">:</b>')
      units=[...digits.querySelectorAll('strong')]
    }
    if(!day)parts.shift()
    parts.forEach((v,i)=>{if(previous[i]!==v)units[i].textContent=v})
    previous=parts
    if(delta<=0&&!busy&&!synced&&!failed)sync()
  }
  function retry(text){
    notice.hidden=false;notice.textContent=text
    button.hidden=false;button.disabled=false;button.textContent='Volver a intentar'
  }
  async function sync() {
    if(busy || ended || opened) return
    busy=true;lastAttempt=performance.now()
    try {
      const clock=await gate('clock')
      offset=clock.now-performance.now();until=clock.release;synced=true;failed=false
      button.hidden=true;notice.hidden=true;foot.hidden=false;digits.hidden=false
      foot.innerHTML=lock+'Se abre a medianoche'
    }catch{
      failed=true
      if(remaining()<=0){digits.hidden=true;foot.hidden=true;retry('Necesitamos conexión para abrir la sorpresa.')}
      else foot.textContent='Sin conexión · Esperando para verificar la hora'
    }finally{busy=false;display()}
  }
  let timer
  const resume=()=>{if(!document.hidden&&!ended){display();sync()}}
  const cleanup=()=>{
    ended=true;clearInterval(timer);disposeSky?.()
    document.removeEventListener('visibilitychange',resume)
    window.removeEventListener('pageshow',resume)
    window.removeEventListener('online',resume)
  }
  async function openGift(){
    if(!opened){return sync()}
    if(!token){button.hidden=true;notice.hidden=false;notice.textContent='Abre el enlace de invitación que te envié.';return}
    if(busy)return
    busy=true;button.disabled=true;button.textContent='Abriendo…';notice.hidden=true
    try {
      const result=await gate('read',{token})
      if(result.state==='locked'){
        offset=result.now-performance.now();until=result.release;opened=false;failed=false
        digits.hidden=false;button.hidden=true;foot.hidden=false;title.innerHTML='Para ti, <i>mi amor</i>';display()
        return
      }
      if(result.state!=='open'){retry('Estoy preparando los últimos detalles para ti.');return}
      let {urls,story:data}=result
      let expires=performance.now()+3300000
      const photoUrl=async path=>{
        if(performance.now()>expires){
          const next=await gate('read',{token})
          if(next.urls){urls=next.urls;expires=performance.now()+3300000}
        }
        return urls[path]
      }
      const target=document.createElement('div')
      target.className='reader'
      await story(target,data,photoUrl)
      cleanup();root.replaceChildren(target)
      try{sessionStorage.setItem('regalo-2027-visto','1')}catch{}
    } catch(e) {retry(e.status===403?'Revisa que el enlace de invitación esté completo.':'No pudimos abrir tu regalo. Revisa la conexión.')}
    finally {busy=false;button.disabled=false}
  }
  button.addEventListener('click',openGift)
  timer=setInterval(()=>{display();if(!opened&&performance.now()-lastAttempt>(failed?12000:120000))sync()},250)
  document.addEventListener('visibilitychange',resume)
  window.addEventListener('online',resume)
  window.addEventListener('pageshow',resume)
  display()
  sync().then(()=>{try{if(token&&opened&&!busy&&sessionStorage.getItem('regalo-2027-visto')) openGift()}catch{}})
}
function errorPage(){
  root.innerHTML='<main class="retry-page"><h1>Vuelve a intentarlo</h1><p>Revisa tu conexión para continuar.</p><button>Recargar</button></main>'
  root.querySelector('button').onclick=()=>location.reload()
}
if(!publicKey?.startsWith('sb_publishable_')) errorPage()
else if(fragment.has('admin')||fragment.has('activar')){
  document.title='Mi panel · Bajo las estrellas'
  const activation=fragment.get('activar')
  import('./owner.js').then(m=>m.start(root,activation,{gate,story,base,publicKey})).catch(errorPage)
}else wait(fragment.get('regalo'))
window.addEventListener('hashchange',()=>location.reload())
