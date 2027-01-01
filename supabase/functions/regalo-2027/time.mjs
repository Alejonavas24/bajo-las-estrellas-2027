export const release = Date.parse('2027-01-01T00:00:00-05:00')
export const phase = now => Number.isFinite(now) && now >= release ? 'open' : 'locked'

// Solo los campos de los capítulos son visibles de antemano. No copies el borrador entero.
export function guestPayload(story, now, action) {
  const state = phase(now)
  const clock = { now, release, state }
  if (!story?.chapters?.length) return { ...clock, state: 'empty' }
  const finale = state === 'open'
    ? { song: story.song, phone: story.phone, message: story.message }
    : undefined
  if (action === 'finale') return finale ? { ...clock, finale } : clock
  const chapters = story.chapters.map(({ id, title, letter, photos }) => ({ id, title, letter, photos }))
  return { ...clock, story: { chapters, ...finale } }
}
