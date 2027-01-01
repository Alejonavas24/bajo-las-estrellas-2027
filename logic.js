export function duration(milliseconds) {
  let seconds = Math.max(0, Math.ceil(milliseconds/1000))
  const days = Math.floor(seconds/86400)
  const parts = [Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60]
  return [days,...parts].map(n=>String(n).padStart(2,'0'))
}
function spotifyId(url) {
  if(url.hostname !== 'open.spotify.com') return ''
  return url.pathname.match(/^\/(?:intl-[a-zA-Z-]+\/)?(?:embed\/)?track\/([a-zA-Z0-9]+)\/?$/)?.[1] || ''
}
export function music(input) {
  try {
    const url = new URL(input.trim())
    if(url.protocol !== 'https:' || url.username || url.password || url.port) return ''
    const host = url.hostname.toLowerCase()
    if(spotifyId(url)) return url.href
    if(['spotify.link','spotify.app.link'].includes(host) && url.pathname.length>1) return url.href
    if(host==='youtu.be' && /^\/[\w-]+\/?$/.test(url.pathname)) return url.href
    if(['www.youtube.com','music.youtube.com','m.youtube.com','youtube.com'].includes(host) &&
      ((url.pathname==='/watch' && url.searchParams.get('v')) || /^\/(shorts|live|embed)\/[\w-]+/.test(url.pathname))) return url.href
  } catch {}
  return ''
}
export function spotifyTrack(input) {
  const href = music(input)
  const id = href && spotifyId(new URL(href))
  if(!id) return null
  return {
    embed: 'https://open.spotify.com/embed/track/' + id,
    href: 'https://open.spotify.com/track/' + id
  }
}
export function whatsApp(phone,message){
  if(!/^[+()\s.0-9-]+$/.test(phone))return ''
  const digits=phone.replace(/\D/g,'')
  const normalized=/^3\d{9}$/.test(digits)?'57'+digits:digits
  if(!/^[1-9]\d{7,14}$/.test(normalized)||!message?.trim())return ''
  return 'https://wa.me/'+normalized+'?text='+encodeURIComponent(message.trim())
}
export function validate(data) {
  if(data.song.trim() && !music(data.song)) throw Error('Pega el enlace HTTPS de una canción de Spotify o un video de YouTube.')
  if(data.phone.trim() && !whatsApp(data.phone,'prueba'))throw Error('Revisa el número de WhatsApp. Incluye el código de país.')
  if(data.chapters.length>24||data.chapters.some(c=>c.photos.length>12||c.title.length>120||c.letter.length>8000))throw Error('Revisa la cantidad de fotos o la longitud de la carta.')
}
export const uniquePaths = data => [...new Set(data.chapters.flatMap(c=>c.photos))]
