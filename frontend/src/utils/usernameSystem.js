export const ROLE_USERNAME_PREFIX = {
  candidate: 'cand',
  employer: 'emp',
  institute: 'inst',
  trainer: 'trn',
  government: 'gov',
}

const STORAGE_KEY = 'sv_registered_usernames'

const RESERVED_HANDLES = new Set([
  'admin',
  'root',
  'support',
  'skillvistaar',
  'help',
  'system',
  'official',
  'moderator',
])

const SEEDED_USERNAMES = [
  'alex_morgan',
  'acme_corp',
  'national_skill',
  'priya_sharma',
  'skill_mission',
]

/**
 * Normalizes a raw user handle into lowercase alphanumeric + underscores.
 */
export function normalizeHandle(raw = '') {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[\s-]+/g, '_')
    .replace(/[^a-z0-9_]/g, '')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 24)
}

export function stripRolePrefix(username = '') {
  return String(username || '')
    .trim()
    .replace(/^@(?:cand|emp|inst|trn|gov|user)\./i, '')
    .replace(/^@/, '')
}

/**
 * Formats a clean unified username without @role prefix.
 */
export function formatUnifiedUsername(_roleId, handle) {
  return normalizeHandle(stripRolePrefix(handle))
}

/**
 * Validates handle format and reserved keywords.
 */
export function validateHandle(rawHandle) {
  const handle = normalizeHandle(rawHandle)
  if (!handle) {
    return { valid: false, error: 'Please choose a username handle.' }
  }
  if (handle.length < 3) {
    return { valid: false, error: 'Username handle must be at least 3 characters.' }
  }
  if (!/^[a-z0-9][a-z0-9_]*[a-z0-9]$/.test(handle)) {
    return {
      valid: false,
      error: 'Use only lowercase letters, numbers, and underscores.',
    }
  }
  if (RESERVED_HANDLES.has(handle)) {
    return { valid: false, error: 'This handle is reserved. Please pick another.' }
  }
  return { valid: true, error: '' }
}

export function getRegisteredUsernames() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    const list = Array.isArray(saved) ? saved : []
    return new Set([...SEEDED_USERNAMES, ...list])
  } catch {
    return new Set(SEEDED_USERNAMES)
  }
}

export function isUsernameAvailable(roleId, rawHandle) {
  const { valid } = validateHandle(rawHandle)
  if (!valid) return false
  const full = formatUnifiedUsername(roleId, rawHandle)
  return !getRegisteredUsernames().has(full)
}

export function registerUnifiedUsername(roleId, rawHandle) {
  const full = formatUnifiedUsername(roleId, rawHandle)
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    const list = Array.isArray(saved) ? saved : []
    if (!list.includes(full)) {
      list.push(full)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
  return full
}

export function releaseUnifiedUsername(username = '') {
  const clean = String(username || '').trim().toLowerCase()
  if (!clean) return
  const withAt = clean.startsWith('@') ? clean : `@${clean}`
  const withoutAt = clean.startsWith('@') ? clean.slice(1) : clean
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    const list = Array.isArray(saved) ? saved : []
    const next = list.filter((u) => {
      const low = String(u || '').toLowerCase()
      return low !== clean && low !== withAt && low !== withoutAt
    })
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Ignore storage errors
  }
}

/**
 * Generates up to 3 available organized handle suggestions from a seed string.
 */
export function suggestAvailableHandles(seed, roleId) {
  let base = normalizeHandle(seed)
  if (base.length < 3) base = 'user'
  const candidates = [
    base,
    `${base.slice(0, 20)}_01`,
    `${base.slice(0, 20)}_26`,
    `${base.slice(0, 18)}_sv`,
  ]
  const unique = []
  for (const cand of candidates) {
    if (isUsernameAvailable(roleId, cand) && !unique.includes(cand)) {
      unique.push(cand)
    }
    if (unique.length >= 3) break
  }
  return unique
}

