const ACCOUNTS_KEY = 'sv_user_accounts'
const SESSION_KEY = 'sv_active_session'

// Login-only Super Admin account (no signup)
const ADMIN_ACCOUNT = {
  id: 'ADMIN-SKILLVISTAAR-01',
  role: 'admin',
  roleName: 'Super Admin',
  username: 'skillvistaar',
  email: 'skillvistaar@gmail.com',
  mobile: '9572182088',
  password: import.meta.env.VITE_ADMIN_PASSWORD || 'SkillVistaar@2026',
  status: 'Active',
  profile: {
    fullName: 'SkillVistaar Central Command',
    designation: 'Platform Super Administrator',
  },
  createdAt: '2026-01-01T00:00:00Z',
}

function readAccounts() {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeAccounts(list) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list))
  } catch {
    // Ignore storage errors
  }
}

function normalizePhone(raw = '') {
  const digits = String(raw).replace(/\D/g, '')
  return digits.length > 10 ? digits.slice(-10) : digits
}

function normalizeIdentifier(raw = '') {
  return String(raw).trim().toLowerCase()
}

export function saveUserAccount({
  role,
  roleName,
  username,
  email,
  mobile,
  password,
  profile = {},
}) {
  const accounts = readAccounts()
  const cleanEmail = normalizeIdentifier(email)
  const cleanPhone = normalizePhone(mobile)
  const cleanUsername = normalizeIdentifier(username)

  const record = {
    id: `USR-${Date.now()}`,
    role,
    roleName,
    username: cleanUsername,
    email: cleanEmail,
    mobile: cleanPhone,
    password,
    profile,
    createdAt: new Date().toISOString(),
  }

  const filtered = accounts.filter(
    (a) => a.email !== cleanEmail && a.username !== cleanUsername
  )
  writeAccounts([record, ...filtered])
  return record
}

export function authenticateUser(identifier, password, remember = true) {
  const rawId = String(identifier || '').trim()
  const pwd = String(password || '')
  if (!rawId || !pwd) {
    return { ok: false, error: 'Please enter your email, mobile number, or username and password.' }
  }

  const idLower = normalizeIdentifier(rawId)
  const idWithAt = idLower.startsWith('@') ? idLower : `@${idLower}`
  const idPhone = normalizePhone(rawId)

  const accounts = [ADMIN_ACCOUNT, ...readAccounts()]
  const matched = accounts.find((acc) => {
    const emailMatch = acc.email && acc.email === idLower
    const usernameMatch =
      acc.username &&
      (acc.username === idLower ||
        acc.username === idWithAt ||
        acc.username.split('.')[1] === idLower)
    const phoneMatch = acc.mobile && idPhone.length === 10 && acc.mobile === idPhone
    return emailMatch || usernameMatch || phoneMatch
  })

  if (!matched) {
    return {
      ok: false,
      error: 'No account found with that email, mobile number, or username.',
    }
  }

  if (matched.password !== pwd) {
    return {
      ok: false,
      error: 'Incorrect password for this account. Please try again.',
    }
  }

  const session = {
    id: matched.id,
    role: matched.role,
    roleName: matched.roleName,
    username: matched.username,
    email: matched.email,
    mobile: matched.mobile,
    profile: matched.profile,
    signedInAt: new Date().toISOString(),
  }

  try {
    const store = remember ? localStorage : sessionStorage
    store.setItem(SESSION_KEY, JSON.stringify(session))
  } catch {
    // Ignore storage errors
  }

  return { ok: true, user: session }
}

export function getActiveSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function clearActiveSession() {
  try {
    localStorage.removeItem(SESSION_KEY)
    sessionStorage.removeItem(SESSION_KEY)
  } catch {
    // Ignore storage errors
  }
}

export function getAllRegisteredUsers() {
  return readAccounts()
}

export function updateUserAccountStatus(userId, nextStatus) {
  const updated = readAccounts().map((acc) =>
    acc.id === userId ? { ...acc, status: nextStatus } : acc
  )
  writeAccounts(updated)
  return updated
}

