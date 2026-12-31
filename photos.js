// Algunos JPEG progresivos se descargan sin el marcador de fin (EOI).
// El archivo elegido se conserva. Solo completamos la copia en memoria.
export async function jpegForDecode(file) {
  if (file.type !== 'image/jpeg' || file.size < 4) return file
  const header = new Uint8Array(await file.slice(0, 3).arrayBuffer())
  if (header[0] !== 0xff || header[1] !== 0xd8 || header[2] !== 0xff) return file
  const end = new Uint8Array(await file.slice(-2).arrayBuffer())
  if (end[0] === 0xff && end[1] === 0xd9) return file
  return new Blob([file, Uint8Array.of(0xff, 0xd9)], {type:file.type})
}

export async function decodePhoto(file) {
  if (typeof createImageBitmap === 'function') {
    try { return await createImageBitmap(file) } catch { /* Usar la ruta compatible. */ }
  }
  const source = await jpegForDecode(file)
  const url = URL.createObjectURL(source)
  const img = new Image()
  try {
    img.src = url
    await img.decode()
    if (!img.naturalWidth || !img.naturalHeight) throw Error()
    return img
  } catch {
    throw Error('No se pudo leer «' + file.name + '». Prueba a descargar la foto completa de nuevo.')
  } finally {
    URL.revokeObjectURL(url)
  }
}
