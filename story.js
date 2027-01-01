import { spotifyTrack } from './logic.js'

const glyphs = {
  moon: 'M21.5 14A9.7 9.7 0 0 1 10 2.5 9.7 9.7 0 1 0 21.5 14Z',
  prev: 'm14.5 5-7 7 7 7',
  next: 'm9.5 5 7 7-7 7',
  right: 'M2 12h20m-7-6 7 6-7 6',
  left: 'M22 12H2m7-6-7 6 7 6',
  heart: 'M12 21S2 14 2 8a5.25 5.25 0 0 1 10-2 5.25 5.25 0 0 1 10 2c0 6-10 13-10 13Z',
  music: 'M9 17.5V5l12-3v12.5m-12 3a3.5 3 0 1 1-7 0 3.5 3 0 0 1 7 0Zm12-3a3.5 3 0 1 1-7 0 3.5 3 0 0 1 7 0Z',
  close: 'M5 5l14 14M19 5 5 19',
  expand: 'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
  plane: 'M3 11 21 3l-8 18-3-7-7-3Zm7 3L21 3',
  return: 'M8 4 3 9l5 5M3 9h11a6 6 0 0 1 0 12h-3'
}

function element(tag, cls, text) {
  const el = document.createElement(tag)
  if (cls) el.className = 'st-' + cls
  if (text != null) el.textContent = text
  return el
}
function icon(name) {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('fill', name === 'moon' ? 'currentColor' : 'none')
  svg.setAttribute('stroke', 'currentColor')
  svg.setAttribute('stroke-linejoin', 'round')
  svg.setAttribute('stroke-linecap', 'round')
  svg.setAttribute('stroke-width', '1.55')
  const path = document.createElementNS(ns, 'path')
  path.setAttribute('d', glyphs[name])
  svg.append(path)
  return svg
}
function control(cls, label, glyph, handler) {
  const button = element('button', cls)
  button.type = 'button'
  button.setAttribute('aria-label', label)
  button.append(icon(glyph))
  button.addEventListener('click', handler)
  return button
}
function external(cls, url, label, glyph) {
  let href
  try {
    const link = new URL(url)
    if (link.protocol === 'https:') href = link.href
  } catch { /* Not configured in this draft. */ }
  const action = element(href ? 'a' : 'button', cls)
  if (href) {
    action.href = href
    action.target = '_blank'
    action.rel = 'noopener noreferrer'
  } else {
    action.type = 'button'
    action.disabled = true
  }
  action.append(icon(glyph), label)
  return action
}
function night() {
  const backdrop = element('div', 'night')
  backdrop.setAttribute('aria-hidden', 'true')
  for (let i = 1; i <= 94; i++) {
    const light = element('i')
    light.style.left = (i * 73.11 % 100) + '%'
    light.style.top = (i * i * 19.87 % 100) + '%'
    light.style.animationDelay = -(i % 10) * .43 + 's'
    backdrop.append(light)
  }
  const accents = [[12,12],[82,16],[7,45],[90,52],[16,84],[84,91]]
  for (const [x,y] of accents) {
    const star = element('span')
    star.style.left = x + '%'
    star.style.top = y + '%'
    star.style.animationDelay = -(y%5) + 's'
    backdrop.append(star)
  }
  return backdrop
}

function gallery(photos, photoUrl, title) {
  const holder = element('div', 'gallery')
  const frame = element('div', 'frame')
  const holderArt = element('div', 'placeholder')
  const status = element('span')
  status.setAttribute('role', 'status')
  holderArt.append(icon('heart'), status)
  holder.append(frame)
  frame.append(holderArt)
  if (!photos.length) return holder

  let current = 0
  let request = 0
  const counter = element('span', 'counter')
  counter.setAttribute('aria-live', 'polite')
  if (photos.length > 1) {
    holder.append(
      control('previous-photo', 'Foto anterior', 'prev', () => display(current - 1)),
      control('next-photo', 'Foto siguiente', 'next', () => display(current + 1)),
      counter
    )
    let start
    frame.addEventListener('touchstart', e => {
      start = e.touches.length === 1 ? e.touches[0] : null
    }, {passive:true})
    frame.addEventListener('touchend', e => {
      if (!start) return
      const dx = e.changedTouches[0].clientX - start.clientX
      const dy = e.changedTouches[0].clientY - start.clientY
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)*1.6) display(current + (dx < 0 ? 1 : -1))
      start = null
    }, {passive:true})
  }
  const dialog = element('dialog', 'zoom')
  dialog.setAttribute('aria-label', 'Fotografía completa')
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close() })
  holder.append(dialog)
  const close = control('close', 'Cerrar fotografía', 'close', () => dialog.close())
  const open = control('open', 'Ver fotografía completa', 'expand', () => {
    const full = open.querySelector('img').cloneNode()
    dialog.replaceChildren(full, close)
    dialog.showModal()
  })
  async function display(index) {
    const token = ++request
    current = (index + photos.length) % photos.length
    const count = (current + 1) + ' de ' + photos.length
    counter.textContent = count
    frame.replaceChildren(holderArt)
    status.textContent = 'Cargando foto…'
    try {
      const url = await photoUrl(photos[current])
      if (request !== token) return
      if (!url) throw Error('Sin fotografía')
      const img = new Image()
      img.alt = title + ' · Foto ' + count
      img.referrerPolicy = 'no-referrer'
      img.src = url
      await img.decode()
      if (request !== token) return
      open.replaceChildren(img, icon('expand'))
      frame.replaceChildren(open)
    } catch {
      if (request !== token) return
      const retry = element('button','retry','Reintentar')
      retry.type = 'button'
      retry.onclick = () => display(current)
      status.replaceChildren('No se pudo cargar la foto.',retry)
    }
  }
  display(0)
  return holder
}

function finale(page, songUrl, whatsappUrl, preview) {
  const heading = element('h1','dedication','La primera canción que te dedico en 2027')
  page.append(heading)
  const track = spotifyTrack(songUrl)
  if (track) {
    const player = element('iframe','player')
    player.title = 'La primera canción del año en Spotify'
    player.referrerPolicy = 'no-referrer'
    player.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture'
    player.allowFullscreen = true
    player.loading = 'lazy'
    player.src = track.embed
    page.append(player)
  }
  const song = external('listen',track?.href || songUrl,track ? 'Abrir en Spotify' : 'Escuchar la canción','music')
  const ticket = element('section','ticket')
  const head = element('div','ticket-top')
  head.append(icon('heart'), 'Vale por')
  const coupon = element('h2',null,'Nuestro primer beso del año')
  const claim = external('claim',whatsappUrl,'Canjear mi beso','plane')
  ticket.append(head, coupon, element('p',null,'Y todos los que quieras después.'), claim,
    element('div','stub','Besos ilimitados  ·  Sin vencimiento'))
  page.append(song,ticket)
  if (preview && (!songUrl || !whatsappUrl)) {
    const missing = [!songUrl && 'el enlace de la canción',!whatsappUrl && 'el número de WhatsApp'].filter(Boolean)
    page.append(element('p','note','Para probarlo, añade '+missing.join(' y ')+ ' en tu panel.'))
  }
}

export function showStory(root, {data,photoUrl,preview,songUrl,whatsappUrl,position,onPosition,countdown}) {
  const chapters = Array.isArray(data?.chapters) ? data.chapters : []
  const story = element('div')
  story.className = 'story'
  const scroll = element('div','scroll')
  const backdrop = night()
  story.append(backdrop,scroll)
  root.replaceChildren(story)
  let leaveWait
  function render(idx, user = true) {
    leaveWait?.()
    leaveWait = null
    const end = idx === chapters.length
    if (end && countdown && !preview) {
      story.hidden = true
      const holder = element('div','waiting')
      root.append(holder)
      const stop = countdown(holder, () => render(Math.max(0,idx-1)), links => {
        songUrl = links.songUrl
        whatsappUrl = links.whatsappUrl
        countdown = null
        render(idx)
      })
      leaveWait = () => { stop(); holder.remove(); story.hidden = false }
      if (user) onPosition?.(idx)
      return
    }
    const ch = chapters[idx]
    const page = element('article',end ? 'final' : 'chapter')
    const label = end ? 'Para ti' : 'Capítulo ' + String(idx + 1).padStart(2,'0')
    const badge = element('div','badge',label)
    badge.append(icon('moon'))
    badge.tabIndex = -1
    page.append(badge)
    if (end) {
      finale(page,songUrl,whatsappUrl,preview)
    } else {
      const title = ch.title || label
      page.append(gallery(ch.photos || [],photoUrl,title),element('h1',null,title))
      if (ch.letter) page.append(element('p','letter',ch.letter))
    }
    if (chapters.length) {
      const nav = element('nav','nav')
      nav.setAttribute('aria-label','Recorrer la historia')
      if (idx > 0) nav.append(control('back','Capítulo anterior','left',() => render(idx - 1)))
      const label = end ? 'Volver al inicio' : (idx === chapters.length - 1 ? 'Una sorpresa más' : 'Siguiente capítulo')
      const next = control('forward',label,end ? 'return' : 'right',() => render(end ? 0 : idx + 1))
      next.prepend(label)
      nav.append(next)
      page.append(nav)
    }
    scroll.replaceChildren(page)
    scroll.scrollTop = 0
    if (user) {
      badge.focus({preventScroll:true})
      onPosition?.(idx)
    }
  }
  render(Number.isInteger(position) ? Math.min(Math.max(0,position),chapters.length) : 0, false)
  return () => { leaveWait?.(); story.remove() }
}
