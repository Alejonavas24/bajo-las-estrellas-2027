import { mountSky } from './sky.js'
import { duration, music, whatsApp } from './logic.js'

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

function links(data) {
  return {songUrl:music(data.song || ''),whatsappUrl:whatsApp(data.phone || '',data.message || '')}
}

export async function story(container,data,photoUrl,{preview=false,startAtFinal=false,countdown}={}){
  const {showStory} = await import('./story.js')
  const key='regalo-2027-pagina'
  let position=preview && startAtFinal ? data.chapters.length : 0
  if(!preview) try { position=Math.min(data.chapters.length,Math.max(0,Number(sessionStorage.getItem(key))||0)) } catch {}
  return showStory(container,{data,photoUrl,preview,position,countdown,...links(data),
    onPosition:i=>{ if(!preview) try{sessionStorage.setItem(key,String(i))}catch{} }
  })
}

const heart = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 21 4 13C-3 6 6-1 12 6c6-7 15 0 8 7Z"/></svg>'
function scene(container,caption,heading) {
  container.innerHTML = '<main class="wait"><div class="sky" aria-hidden="true"></div><div class="center">'+
    '<div class="date"><i class="line"></i>'+caption+'<i class="line"></i></div>'+
    '<h1>'+heading+'</h1><button type="button" class="primary"></button>'+
    '<p class="notice" hidden role="status"></p></div></main>'
  const find=sel=>container.querySelector(sel)
  const stop=mountSky(find('.sky'))
  const button=find('.primary'), notice=find('.notice')
  function info(message=''){
    notice.hidden=!message
    notice.textContent=message
  }
  return {stop,button,info,main:find('.wait'),title:find('h1')}
}

function waitForFinal(container,token,initial,back,show) {
  const {stop,button,info,main,title}=scene(container,'1 de enero de 2027','Una sorpresa <i>más</i>')
  main.classList.add('midnight')
  main.insertAdjacentHTML('afterbegin','<button type="button" class="st-back"><span aria-hidden="true">←</span> Volver a la carta</button>')
  main.querySelector('.st-back').onclick=back
  main.insertAdjacentHTML('beforeend','<div class="foot"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 1 1 8 0v3M12 15v2"/></svg>Se abre a medianoche en Colombia</div>')
  const foot=main.querySelector('.foot')
  const digits=document.createElement('div')
  digits.className='digits'
  digits.setAttribute('role','timer')
  digits.setAttribute('aria-label','Tiempo para abrir la sorpresa')
  button.before(digits)
  button.hidden=true
  let clock=initial, done=false, busy=false, failed=false, lastAttempt=0
  let lastDay, units=[], previous=[]
  const remaining=()=>clock.release-clock.now-(performance.now()-clock.at)
  function tick(){
    if(done||document.hidden)return
    const left=remaining()
    if(!failed) {
      const parts=duration(left),day=parts[0]!=='00'
      if(lastDay!==day){
        lastDay=day;previous=[]
        const names=day?['Días','Horas','Minutos','Segundos']:['Horas','Minutos','Segundos']
        digits.innerHTML=names.map(label=>'<div><strong></strong><span>'+label+'</span></div>').join('<b aria-hidden="true">:</b>')
        units=[...digits.querySelectorAll('strong')]
      }
      if(!day)parts.shift()
      parts.forEach((v,i)=>{if(previous[i]!==v)units[i].textContent=v})
      previous=parts
    }
    if(!busy && (performance.now()-lastAttempt>(failed?12000:120000) || (left<=0&&!failed))) sync()
  }
  async function sync(){
    if(done||busy)return
    busy=true;lastAttempt=performance.now()
    try{
      const response=await gate('finale',{token})
      if(done)return
      if(response.state==='open'&&response.finale){
        done=true
        clearInterval(timer)
        digits.hidden=true;foot.hidden=true;info()
        title.innerHTML='Feliz año, <i>mi amor</i>'
        button.innerHTML='Abrir mi regalo '+heart
        button.hidden=false
        button.onclick=()=>show(links(response.finale))
        return
      }
      if(response.state!=='locked')throw Error()
      clock={...response,at:performance.now()}
      failed=false;digits.hidden=false;foot.hidden=false;button.hidden=true
      info()
    }catch{
      if(done)return
      failed=true;digits.hidden=true;foot.hidden=true
      info('No pudimos comprobar la hora. Puedes volver a leer la carta mientras tanto.')
      button.textContent='Volver a intentar'
      button.hidden=false;button.onclick=sync
    } finally {busy=false}
  }
  const resume=()=>{if(!document.hidden)sync()}
  const timer=setInterval(tick,250)
  document.addEventListener('visibilitychange',resume)
  window.addEventListener('online',resume)
  window.addEventListener('pageshow',resume)
  sync();tick()
  return ()=>{
    done=true;clearInterval(timer);stop()
    document.removeEventListener('visibilitychange',resume)
    window.removeEventListener('online',resume)
    window.removeEventListener('pageshow',resume)
  }
}

function invite(token){
  const {stop,button,info}=scene(root,'Nuestro 2026','Para ti, <i>mi amor</i>')
  if(!token){
    button.hidden=true
    info('Abre tu enlace de invitación para leer nuestra historia.')
    return
  }
  const label='Leer nuestra historia '+heart
  button.innerHTML=label
  async function read(){
    if(button.disabled)return
    button.disabled=true;button.textContent='Abriendo…';info()
    let target
    try{
      const result=await gate('read',{token})
      if(!result.story?.chapters?.length){
        info('Estoy preparando los últimos detalles para ti.')
        button.innerHTML=label
        return
      }
      const clock={now:result.now,release:result.release,at:performance.now()}
      let urls=result.urls,expires=Date.now()+3300000
      const photoUrl=async path=>{
        if(Date.now()>expires){
          const next=await gate('read',{token})
          if(next.urls){urls=next.urls;expires=Date.now()+3300000}
        }
        return urls[path]
      }
      const countdown=result.state==='open'?null:
        (container,back,show)=>waitForFinal(container,token,clock,back,show)
      target=document.createElement('div')
      target.className='reader'
      root.append(target)
      await story(target,result.story,photoUrl,{countdown})
      stop();root.replaceChildren(target)
      try{sessionStorage.setItem('regalo-2027-visto','1')}catch{}
    }catch(e){
      target?.remove()
      info(e.status===403?'Revisa que el enlace de invitación esté completo.':'No pudimos abrir la carta. Revisa tu conexión.')
      button.textContent='Volver a intentar'
    }finally{button.disabled=false}
  }
  button.onclick=read
  try{if(sessionStorage.getItem('regalo-2027-visto'))read()}catch{}
}
function errorPage(){
  root.innerHTML='<main class="retry-page"><h1>Vuelve a intentarlo</h1><p>Revisa tu conexión para continuar.</p><button>Recargar</button></main>'
  root.querySelector('button').onclick=()=>location.reload()
}
if(!publicKey?.startsWith('sb_publishable_')) errorPage()
else if(fragment.has('admin')||fragment.has('activar')){
  document.title='Mi panel · Bajo las estrellas'
  const activation=fragment.get('activar')
  const previewFinal=!activation && fragment.get('admin')==='final'
  import('./owner.js').then(m=>m.start(root,activation,{gate,story,base,publicKey,previewFinal})).catch(errorPage)
}else invite(fragment.get('regalo'))
window.addEventListener('hashchange',()=>location.reload())
