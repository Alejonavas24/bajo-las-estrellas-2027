const paths = {
  moon: '<path d="M18.8 16A9 9 0 0 1 8 5.2a8.4 8.4 0 1 0 10.8 10.8Z"/><path d="m16 2 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/><path d="M20 10v3m-1.5-1.5h3"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  eye: '<path d="M2 12s3.7-7 10-7 10 7 10 7-3.7 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  save: '<path d="M4 3h12l5 5v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm4 0v6h8V3M7 21v-7h10v7"/>',
  exit: '<path d="M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5"/>',
  link: '<path d="m8 9-4 4a5 5 0 0 0 7 7l4-4m1-1 4-4a5 5 0 0 0-7-7L9 8m-1 8 8-8"/>',
  music: '<path d="M9 17V5l11-2v12M9 9l11-2"/><ellipse cx="6" cy="17" rx="3" ry="2.5"/><ellipse cx="17" cy="15" rx="3" ry="2.5"/>',
  up: '<path d="m5 15 7-7 7 7"/>',
  down: '<path d="m5 9 7 7 7-7"/>',
  left: '<path d="m14 5-7 7 7 7"/>',
  right: '<path d="m10 5 7 7-7 7"/>',
  delete: '<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
  upload: '<path d="M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5"/>',
  heart: '<path d="M12 21 3.8 12.5C-1 7 5.4 0 10.7 5.1L12 6.5l1.3-1.4C18.6 0 25 7 20.2 12.5Z"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
}

const icon = key => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7">${paths[key]}</svg>`
const number = i => String(i + 1).padStart(2, '0')
const newChapter = () => ({ id: crypto.randomUUID(), title: '', letter: '', photos: [] })
const action = (key, label, disabled = false, index = '') =>
  `<button type="button" class="tiny" data-action="${key}" data-index="${index}" aria-label="${label}" title="${label}" ${disabled ? 'disabled' : ''}>${icon(key)}</button>`

export function mountAdmin(root, api) {
  const data = structuredClone(api.data)
  const chapters = data.chapters
  if (!chapters.length && !api.hasSaved) chapters.push(newChapter())
  const removedChapters = []
  if (!data.message) data.message = 'Amor, vengo a reclamar mi beso de Año Nuevo ❤️'
  // A null selection refers to the dedication and the reusable coupon.
  let selected = chapters.length && !api.previewFinal ? 0 : null
  let dirty = false
  let busy = false
  let confirmation
  const $ = selector => root.querySelector(selector)
  root.innerHTML = `
    <div class="author">
      <header class="bar"><div class="bar-inner">
        <div class="brand">${icon('moon')}<span>Bajo las estrellas</span></div>
        <div role="status" class="status"></div>
        <div class="tools">
          <button type="button" class="view" data-action="preview">${icon('eye')} Vista previa</button>
          <button type="button" class="gold" data-action="save">${icon('save')} Guardar</button>
          <button type="button" class="logout" data-action="logout" aria-label="Cerrar sesión" title="Cerrar sesión">${icon('exit')}</button>
        </div>
      </div></header>
      <div class="page">
        <div class="intro">
          <div><div class="eyebrow">${icon('lock')} Panel privado</div>
          <h1>Tu regalo de Año Nuevo</h1>
          <p>La carta y las fotos ya se pueden ver con la invitación.<br>La canción y el bono se abren el 1 de enero de 2027 a las 00:00, hora de Colombia.</p></div>
          <button type="button" class="share" data-action="share">${icon('link')} Copiar invitación</button>
        </div>
        <div class="layout">
          <aside>
            <div class="nav-top"><h2>La historia</h2><button data-action="add" type="button" class="add">${icon('plus')} Añadir capítulo</button></div>
            <nav aria-label="Capítulos y final"></nav>
          </aside>
          <div class="editing">
            <div class="removed" hidden>
              <span role="status"></span>
              <button type="button" data-action="undo-delete">Deshacer</button>
            </div>
            <section class="editor" aria-label="Editar historia"></section>
          </div>
        </div>
      </div>
      <div role="alert" class="notice" hidden></div>
      <dialog aria-labelledby="confirm-heading" aria-describedby="confirm-details">
        <h2 id="confirm-heading"></h2><p id="confirm-details"></p>
        <input aria-label="Enlace de invitación" readonly hidden>
        <div class="line"><button type="button" data-action="cancel">Cancelar</button><button type="button" data-action="confirm" class="share"></button></div>
      </dialog>
    </div>`
  const panel = $('.author')
  const editor = $('.editor')
  const nav = $('nav')
  const status = $('.status')
  const dialog = $('dialog')
  const notice = $('.notice')
  let timeout
  function tell(text, error = false) {
    clearTimeout(timeout)
    notice.hidden = false
    notice.textContent = text
    notice.classList.toggle('error', error)
    timeout = setTimeout(() => { notice.hidden = true }, error ? 8000 : 3500)
  }
  function ask(heading, body, accept, fn, url = '') {
    confirmation = fn
    $('dialog h2').textContent = heading
    $('dialog p').textContent = body
    dialog.classList.toggle('destructive', accept === 'Eliminar capítulo')
    $('dialog [data-action="confirm"]').textContent = accept
    const input = $('dialog input')
    input.hidden = !url
    input.value = url
    dialog.showModal()
    if (url) input.select()
  }
  function changed(value = true) {
    dirty = value
    status.textContent = value ? 'Cambios sin guardar' : 'Guardado'
  }
  function leaving(event) {
    if ((dirty || busy) && panel.isConnected) {
      event.preventDefault()
      event.returnValue = true
    }
  }
  window.addEventListener('beforeunload', leaving)
  const observer = new MutationObserver(() => {
    if (!panel.isConnected) dispose()
  })
  observer.observe(document.body, { childList: true, subtree: true })
  function dispose() {
    observer.disconnect()
    clearTimeout(timeout)
    window.removeEventListener('beforeunload', leaving)
  }
  async function pending(message, operation) {
    if (busy) return
    busy = true
    status.textContent = message
    const focused = document.activeElement
    panel.setAttribute('aria-busy', 'true')
    for (const node of panel.querySelectorAll('.tools,.page')) node.inert = true
    try { await operation() }
    finally {
      for (const node of panel.querySelectorAll('.tools,.page')) node.inert = false
      panel.removeAttribute('aria-busy')
      busy = false
      if (status.textContent === message) status.textContent = dirty ? 'Cambios sin guardar' : ''
      if (focused?.isConnected) focused.focus({preventScroll: true})
    }
  }
  function renderNavigation() {
    nav.replaceChildren()
    const item = (index, label, title) => {
      const button = document.createElement('button')
      button.type = 'button'
      button.dataset.action = 'select'
      button.dataset.index = index ?? ''
      button.innerHTML = `<span>${label}</span><strong></strong>`
      button.lastChild.textContent = title
      if (selected === index) button.setAttribute('aria-current', 'step')
      nav.append(button)
    }
    chapters.forEach((ch, i) => item(i, number(i), ch.title.trim() || 'Sin título'))
    item(null, icon('heart'), 'Canción y cupón')
    const current = nav.querySelector('[aria-current]')
    if (current) {
      nav.scrollLeft = current.offsetLeft - 4
      nav.scrollTop = Math.max(0, current.offsetTop - nav.clientHeight / 2)
    }
  }
  function renderPhotos() {
    const photos = chapters[selected].photos
    const gallery = $('.gallery')
    gallery.replaceChildren()
    photos.forEach((path, i) => {
      const frame = document.createElement('div')
      frame.className = 'photo'
      frame.innerHTML = `<img alt="Foto ${i+1}"><div>${action('left', 'Adelantar foto '+(i+1), !i, i)}
        ${action('right', 'Retrasar foto '+(i+1), i === photos.length-1, i)}
        ${action('delete', 'Quitar foto '+(i+1), false, i)}</div>`
      const image = frame.firstChild
      const failed = () => { image.alt = 'Foto no disponible' }
      image.onerror = failed
      Promise.resolve().then(() => api.photoUrl(path)).then(url => {
        if (image.isConnected && url) image.src = url
        else failed()
      }).catch(failed)
      gallery.append(frame)
    })
  }
  function render() {
    renderNavigation()
    const removed = removedChapters.at(-1)
    $('.removed').hidden = !removed
    $('.removed span').textContent = removed ? 'Quitaste ' + removed.label + '. Pulsa Guardar para aplicar el cambio.' : ''
    $('[data-action="preview"]').disabled = !chapters.length
    $('[data-action="share"]').disabled = !chapters.length
    const chapter = chapters[selected]
    if (chapter) {
      editor.innerHTML = `
        <div class="row chapter-tools">
          <div class="line"><div class="eyebrow">Capítulo ${number(selected)}</div>
            ${action('up', 'Subir capítulo', selected === 0)}${action('down','Bajar capítulo',selected === chapters.length-1)}
          </div>
          <button type="button" class="remove-chapter" data-action="remove-chapter">${icon('delete')} Eliminar capítulo</button>
        </div>
        <label>Título del capítulo<input data-field="title" placeholder="Las tardes contigo"></label>
        <div class="photos"><div class="row"><strong>Fotografías</strong></div>
          <div class="gallery"></div>
          <button type="button" class="drop" data-action="upload">${icon('upload')} <span>Subir fotos<small>JPG, PNG o WebP</small></span></button>
          <input class="picker" type="file" accept="image/jpeg,image/png,image/webp" multiple hidden></div>
        <label>Tu carta<textarea data-field="letter" rows="6" placeholder="Gracias por esas tardes en las que se nos hizo de noche hablando de todo y de nada…"></textarea></label>
        <div class="foot"><button type="button" data-action="next">${selected === chapters.length-1 ? 'Canción y cupón' : 'Siguiente capítulo'} ${icon('right')}</button></div>`
      renderPhotos()
    } else {
      editor.innerHTML = `
        ${chapters.length ? '' : '<div class="empty-chapters"><strong>Tu historia aún no tiene capítulos.</strong><p>Añade uno para poder ver y compartir el regalo.</p><button type="button" data-action="add" class="add">'+icon('plus')+' Añadir capítulo</button></div>'}
        <div class="eyebrow">El final de la historia</div>
        <h2>${icon('music')} La primera canción del año</h2>
        <label>Enlace de Spotify o YouTube<input type="url" data-field="song" placeholder="https://open.spotify.com/track/…" spellcheck="false"></label>
        <p>Para mostrar el reproductor, pega el enlace de la canción que empieza por open.spotify.com. Los enlaces cortos y los de YouTube se abren con un botón.</p>
        <hr><h2>${icon('heart')} Un beso, cada vez que quiera</h2>
        <label>Tu número de WhatsApp<input type="tel" data-field="phone" placeholder="+57 300 123 4567" autocomplete="tel"></label>
        <p>Incluye el indicativo del país. Quien tenga la invitación podrá ver tu número al abrir el regalo.</p>
        <label>Mensaje que ella podrá enviarte<textarea data-field="message" rows="3"></textarea></label>
        <p>Desde medianoche, ella podrá usar el bono tantas veces como quiera. Ella decide cuándo enviar el mensaje.</p>
        <div class="foot"><button type="button" data-action="preview-final">${icon('eye')} Ver el final</button></div>`
    }
    editor.querySelectorAll('[data-field]').forEach(el => {
      el.value = (chapter || data)[el.dataset.field] || ''
      el.maxLength = {title:120,letter:8000,message:500,phone:30,song:2000}[el.dataset.field]
    })
  }
  function goTo(index) {
    selected = index
    render()
    if (editor.getBoundingClientRect().top < 0) panel.scrollIntoView({block: 'start'})
  }
  panel.addEventListener('input', event => {
    const key = event.target.dataset.field
    if (!key) return
    const chapter = chapters[selected]
    ;(chapter || data)[key] = event.target.value
    if (key === 'title') nav.children[selected].lastChild.textContent = chapter.title.trim() || 'Sin título'
    changed()
  })
  async function upload(files) {
    if (!files.length || busy || selected === null) return
    const chapter = chapters[selected]
    const problems = []
    if (chapter.photos.length + files.length > 12) return tell('Puedes añadir hasta 12 fotos por capítulo.', true)
    await pending('Subiendo fotos…', async () => {
      for (const [index,file] of files.entries()) {
        status.textContent = `Subiendo foto ${index+1} de ${files.length}…`
        if (file.size > 20 * 1024 * 1024) {
          problems.push('Cada foto debe pesar como máximo 20 MB.')
          continue
        }
        if (!['image/jpeg','image/png','image/webp'].includes(file.type)) {
          problems.push('Elige fotos JPG, PNG o WebP.')
          continue
        }
        try {
          const path = await api.upload(file)
          if (!path) throw Error('No se pudo subir la foto.')
          chapter.photos.push(path)
          dirty = true
        } catch (e) { problems.push(e.message || 'No se pudo subir la foto.') }
      }
      renderPhotos()
      status.textContent = dirty ? 'Cambios sin guardar' : ''
      if (problems.length) tell(problems[0], true)
      else tell('Fotos añadidas. Guarda para conservar los cambios.')
    })
  }
  panel.addEventListener('change', event => {
    if (!event.target.matches('.picker')) return
    const files = Array.from(event.target.files)
    event.target.value = ''
    upload(files)
  })
  for (const type of ['dragover','dragleave','drop']) {
    panel.addEventListener(type, event => {
      if (!event.dataTransfer.types.includes('Files')) return
      event.preventDefault()
      const drop = $('.drop')
      if (!drop) return
      drop.classList.toggle('drag', type === 'dragover' && drop.contains(event.target))
      if (type === 'drop' && drop.contains(event.target)) upload(Array.from(event.dataTransfer.files))
    })
  }
  async function copy() {
    const url = api.invitation()
    if (!url) throw Error('Guarda el regalo antes de copiar la invitación.')
    try { await navigator.clipboard.writeText(url); tell('Invitación copiada.') }
    catch { ask('Copia la invitación', 'Selecciona el enlace y cópialo.', 'Listo', () => {}, url) }
  }
  function share() {
    const incomplete = !chapters.length || chapters.some(c=>!c.title.trim() || !c.letter.trim() || !c.photos.length)
      || ![data.phone,data.song,data.message].every(value=>value?.trim())
    const notes = []
    if (dirty) notes.push('Los cambios sin guardar no aparecerán en el regalo.')
    if (incomplete) notes.push('Faltan fotos, textos o datos del final.')
    if (notes.length) {
      ask('El regalo aún está en preparación', notes.join(' ')+' Puedes completar los detalles después de compartir el enlace.', 'Copiar enlace', copy)
    } else return copy()
  }
  panel.addEventListener('click', async event => {
    const button = event.target.closest('button[data-action]')
    if (!button || busy || button.disabled) return
    const key = button.dataset.action
    const idx = button.dataset.index
    const chapter = chapters[selected]
    try {
      switch (key) {
        case 'select': goTo(idx === '' ? null : Number(idx)); break
        case 'next': goTo(selected === chapters.length-1 ? null : selected+1); break
        case 'cancel': dialog.close(); break
        case 'confirm': dialog.close(); await confirmation(); break
        case 'add':
          if (chapters.length >= 24) return tell('Puedes añadir hasta 24 capítulos.', true)
          chapters.push(newChapter())
          goTo(chapters.length-1)
          changed()
          $('[data-field="title"]').focus()
          break
        case 'up':
        case 'down': {
          const to = selected + (key === 'up' ? -1 : 1)
          chapters.splice(to, 0, ...chapters.splice(selected,1))
          goTo(to)
          changed()
          break
        }
        case 'left':
        case 'right': {
          const to = Number(idx) + (key === 'left' ? -1 : 1)
          chapter.photos.splice(to, 0, ...chapter.photos.splice(Number(idx),1))
          renderPhotos()
          changed()
          break
        }
        case 'delete':
          ask('¿Quitar esta foto?', 'La foto se retirará del capítulo al guardar.', 'Quitar', () => {
            chapter.photos.splice(Number(idx),1)
            renderPhotos()
            changed()
          })
          break
        case 'remove-chapter': {
          const index = selected
          const title = chapter.title.trim()
          const label = title ? '«'+title+'»' : 'el capítulo '+number(index)
          const count = chapter.photos.length
          const photos = count === 1 ? ' y su foto' : count ? ' y sus '+count+' fotos' : ''
          const last = chapters.length === 1 ? ' Es el último capítulo. El regalo quedará en espera hasta que añadas otro.' : ''
          ask('¿Eliminar el capítulo '+number(index)+'?', 'Al guardar, se eliminará '+label+' con su texto'+photos+'.'+last, 'Eliminar capítulo', () => {
            removedChapters.push({index, chapter, label})
            chapters.splice(index,1)
            goTo(chapters.length ? Math.min(index,chapters.length-1) : null)
            changed()
            $('[data-action="undo-delete"]').focus()
          })
          break
        }
        case 'undo-delete': {
          if (!removedChapters.length) break
          if (chapters.length >= 24) return tell('Solo caben 24 capítulos en la historia.', true)
          const {index,chapter:restored} = removedChapters.pop()
          const to = Math.min(index,chapters.length)
          chapters.splice(to,0,restored)
          goTo(to)
          changed()
          $('[data-field="title"]').focus()
          break
        }
        case 'upload': $('.picker').click(); break
        case 'share': await share(); break
        case 'preview':
        case 'preview-final': await api.preview(structuredClone(data), key === 'preview-final'); break
        case 'save':
          await pending('Guardando…', async () => {
            const warning = await api.save(structuredClone(data))
            removedChapters.length = 0
            $('.removed').hidden = true
            $('.removed span').textContent = ''
            changed(false)
            tell(warning || 'Cambios guardados.', Boolean(warning))
          })
          break
        case 'logout':
          if (dirty) ask('¿Cerrar sesión?', 'Perderás los cambios que no has guardado.', 'Salir sin guardar', () => api.logout())
          else await api.logout()
          break
      }
    } catch (e) { tell(e.message || 'No se pudo completar la acción.', true) }
  })
  render()
  if (api.previewFinal) {
    api.preview(structuredClone(data), true).catch(error => tell(error.message, true))
  }
  return dispose
}
