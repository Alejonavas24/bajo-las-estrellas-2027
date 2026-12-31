export const release = Date.parse('2027-01-01T00:00:00-05:00')
export const phase = now => Number.isFinite(now) && now >= release ? 'open' : 'locked'
