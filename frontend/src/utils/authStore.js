import { logUserActivity } from './activityStore'
import { releaseUnifiedUsername } from './usernameSystem'
import { VERIFICATION_REQUIRED_ROLES, canVerifyAccount } from './verificationRules'

const ACCOUNTS_KEY = 'sv_user_accounts'
const SESSION_KEY = 'sv_active_session'

function getApiBaseUrl() {
  const raw = (import.meta.env.VITE_API_URL || '').trim()
  if (!raw) return ''
  const withScheme =
    raw.startsWith('http://') || raw.startsWith('https://')
      ? raw.replace(/\/+$/, '')
      : `https://${raw.replace(/\/+$/, '')}`
  try {
    const parsed = new URL(withScheme)
    // Render Blueprint fromService (property: host) injects the service slug
    // without `.onrender.com` (e.g. `sv-backend-prpg`).
    if (
      parsed.hostname &&
      !parsed.hostname.includes('.') &&
      parsed.hostname !== 'localhost'
    ) {
      parsed.hostname = `${parsed.hostname}.onrender.com`
    }
    return parsed.toString().replace(/\/+$/, '')
  } catch {
    return withScheme
  }
}

// Login-only Super Admin account (no signup)
const ADMIN_ACCOUNT = {
  id: 'ADMIN-SKILLVISTAAR-01',
  role: 'admin',
  roleName: 'Super Admin',
  username: 'skillvistaar',
  email: 'skillvistaar@gmail.com',
  mobile: '9572182088',
  password: import.meta.env.VITE_ADMIN_PASSWORD || 'Sonu@9572182088',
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

function writeAccounts(list, emitEvent = true) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list))
    if (emitEvent) {
      window.dispatchEvent(new Event('sv_users_changed'))
    }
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

  const enrichedProfile = {
    ...profile,
    accountVerificationStatus:
      profile.accountVerificationStatus ||
      (VERIFICATION_REQUIRED_ROLES.has(role) ? 'Pending Verification' : 'Verified'),
  }

  const record = {
    id: `USR-${Date.now()}`,
    role,
    roleName,
    username: cleanUsername,
    email: cleanEmail,
    mobile: cleanPhone,
    password,
    profile: enrichedProfile,
    createdAt: new Date().toISOString(),
  }

  const filtered = accounts.filter(
    (a) => a.email !== cleanEmail && a.username !== cleanUsername
  )
  writeAccounts([record, ...filtered])

  const apiBase = getApiBaseUrl()
  if (apiBase) {
    fetch(`${apiBase}/api/users/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    }).catch(() => {})
  }

  logUserActivity(record.id, {
    actionType: 'ACCOUNT_REGISTERED',
    title: 'Registered SkillVistaar Account',
    description: `Created ${record.roleName} account (${record.username || record.email}).`,
    category: 'Authentication',
    targetNav: 'portfolio',
    targetLabel: 'View My Portfolio',
    metadata: {
      role: record.roleName,
      username: record.username,
      email: record.email,
      mobile: record.mobile,
    },
  })

  return record
}

export async function checkIdentifierAvailabilityAsync({
  email = '',
  mobile = '',
  username = '',
} = {}) {
  const cleanEmail = normalizeIdentifier(email)
  const cleanPhone = normalizePhone(mobile)
  const cleanUsername = normalizeIdentifier(username)
  const unameWithAt = cleanUsername
    ? cleanUsername.startsWith('@')
      ? cleanUsername
      : `@${cleanUsername}`
    : ''
  const unameWithoutAt = cleanUsername.startsWith('@')
    ? cleanUsername.slice(1)
    : cleanUsername

  const localAccounts = [ADMIN_ACCOUNT, ...readAccounts()]

  let emailAvailable = !cleanEmail
    ? true
    : !localAccounts.some((a) => normalizeIdentifier(a.email) === cleanEmail)
  let mobileAvailable = !(cleanPhone.length === 10)
    ? true
    : !localAccounts.some((a) => normalizePhone(a.mobile) === cleanPhone)
  let usernameAvailable = !cleanUsername
    ? true
    : !localAccounts.some((a) => {
        const u = normalizeIdentifier(a.username)
        const uSuffix = u.includes('.') ? u.split('.').slice(1).join('.') : u
        return (
          u === cleanUsername ||
          u === unameWithAt ||
          u === unameWithoutAt ||
          (unameWithoutAt && uSuffix === unameWithoutAt)
        )
      })

  const apiBase = getApiBaseUrl()
  if (apiBase && (cleanEmail || cleanPhone || cleanUsername)) {
    try {
      const params = new URLSearchParams()
      if (cleanEmail) params.set('email', cleanEmail)
      if (cleanPhone) params.set('mobile', cleanPhone)
      if (cleanUsername) params.set('username', cleanUsername)
      const res = await fetch(`${apiBase}/api/users/check-availability?${params.toString()}`)
      if (res.ok) {
        const data = await res.json()
        if (data.emailAvailable === false) emailAvailable = false
        if (data.mobileAvailable === false) mobileAvailable = false
        if (data.usernameAvailable === false) usernameAvailable = false
      }
    } catch {
      // Fall back to local check if backend is unreachable
    }
  }

  return { emailAvailable, mobileAvailable, usernameAvailable }
}

export async function saveUserAccountAsync(accountInput) {
  const availability = await checkIdentifierAvailabilityAsync({
    email: accountInput.email,
    mobile: accountInput.mobile,
    username: accountInput.username,
  })
  if (!availability.emailAvailable) {
    return { ok: false, error: 'This email address is already registered. Please sign in or use a different email.' }
  }
  if (!availability.mobileAvailable) {
    return { ok: false, error: 'This mobile number is already registered. Please sign in or use a different number.' }
  }
  if (!availability.usernameAvailable) {
    return { ok: false, error: 'This username is already taken. Please choose a different username.' }
  }

  const record = saveUserAccount(accountInput)
  const apiBase = getApiBaseUrl()
  if (apiBase) {
    try {
      const res = await fetch(`${apiBase}/api/users/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record),
      })
      if (res.status === 409) {
        const errData = await res.json().catch(() => ({}))
        const cleaned = readAccounts().filter((a) => a.id !== record.id)
        writeAccounts(cleaned)
        return {
          ok: false,
          error: errData.detail || 'Email, mobile number, or username is already registered.',
        }
      }
      if (res.ok) {
        const saved = await res.json()
        const merged = [
          { ...record, ...saved },
          ...readAccounts().filter(
            (a) => a.email !== record.email && a.username !== record.username
          ),
        ]
        writeAccounts(merged)
      }
    } catch {
      // Local record is already saved; syncUsersFromBackend will retry later
    }
  }
  return { ok: true, record }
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
    status: matched.status || 'Active',
    warnings: matched.warnings || [],
    profile: matched.profile,
    createdAt: matched.createdAt,
    updatedAt: matched.updatedAt || null,
    signedInAt: new Date().toISOString(),
  }

  try {
    const store = remember ? localStorage : sessionStorage
    store.setItem(SESSION_KEY, JSON.stringify(session))
  } catch {
    // Ignore storage errors
  }

  logUserActivity(session.id, {
    actionType: 'SIGN_IN',
    title: 'Signed In to Workspace',
    description: `Authenticated as ${session.username || session.email} (${session.roleName}).`,
    category: 'Authentication',
    targetNav: session.role === 'admin' ? 'users' : 'overview',
    targetLabel: session.role === 'admin' ? 'Open User Registry' : 'Open Overview',
    metadata: {
      identifier: rawId,
      rememberDevice: remember,
      role: session.roleName,
    },
  })

  return { ok: true, user: session }
}

export async function authenticateUserAsync(identifier, password, remember = true) {
  const rawId = normalizeIdentifier(identifier)
  const idWithAt = rawId.startsWith('@') ? rawId : `@${rawId}`
  const idPhone = normalizePhone(identifier)

  // Always check Super Admin locally
  const isAdminMatch =
    rawId === ADMIN_ACCOUNT.email ||
    rawId === ADMIN_ACCOUNT.username ||
    idWithAt === `@${ADMIN_ACCOUNT.username}` ||
    (idPhone.length === 10 && idPhone === ADMIN_ACCOUNT.mobile)

  if (isAdminMatch) {
    return authenticateUser(identifier, password, remember)
  }

  const apiBase = getApiBaseUrl()
  if (!apiBase) {
    return authenticateUser(identifier, password, remember)
  }

  try {
    const res = await fetch(`${apiBase}/api/users/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password }),
    })
    if (res.status === 401) {
      // Backend rejected login (wrong password or account deleted from DB) — clear any stale local copy
      const stale = readAccounts().find(
        (a) =>
          normalizeIdentifier(a.email) === rawId ||
          normalizeIdentifier(a.username) === rawId ||
          normalizeIdentifier(a.username) === idWithAt ||
          (idPhone.length === 10 && normalizePhone(a.mobile) === idPhone)
      )
      if (stale && stale.password === password) {
        // Password matched stale local cache but backend says user no longer exists -> erase stale local data
        eraseLocalUserFootprint(stale)
        return {
          ok: false,
          error: 'This account has been deleted or no longer exists on the platform.',
        }
      }
      return {
        ok: false,
        error: 'Invalid email, mobile number, username, or password.',
      }
    }
    if (!res.ok) {
      return authenticateUser(identifier, password, remember)
    }
    const remoteUser = await res.json()
    const session = {
      ...remoteUser,
      signedInAt: new Date().toISOString(),
    }
    try {
      const store = remember ? localStorage : sessionStorage
      store.setItem(SESSION_KEY, JSON.stringify(session))
    } catch {
      // Ignore storage errors
    }
    logUserActivity(session.id, {
      actionType: 'SIGN_IN',
      title: 'Signed In to Workspace',
      description: `Authenticated via backend as ${session.username || session.email}.`,
      category: 'Authentication',
      targetNav: session.role === 'admin' ? 'users' : 'overview',
      targetLabel: session.role === 'admin' ? 'Open User Registry' : 'Open Overview',
      metadata: {
        identifier,
        rememberDevice: remember,
        role: session.roleName,
      },
    })
    return { ok: true, user: session }
  } catch {
    return authenticateUser(identifier, password, remember)
  }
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
  const active = getActiveSession()
  if (active?.id) {
    logUserActivity(active.id, {
      actionType: 'SIGN_OUT',
      title: 'Signed Out of Workspace',
      description: `Ended session for ${active.username || active.email}.`,
      category: 'Authentication',
      targetNav: active.role === 'admin' ? 'users' : 'overview',
      targetLabel: 'Open Overview',
      metadata: { username: active.username, email: active.email },
    })
  }
  try {
    localStorage.removeItem(SESSION_KEY)
    sessionStorage.removeItem(SESSION_KEY)
  } catch {
    // Ignore storage errors
  }
}

export function getAllRegisteredUsers() {
  return [...readAccounts()].sort((a, b) =>
    String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
  )
}

export function updateUserAccountStatus(userId, nextStatus) {
  const target = readAccounts().find((acc) => acc.id === userId)
  const updated = readAccounts().map((acc) =>
    acc.id === userId ? { ...acc, status: nextStatus, updatedAt: new Date().toISOString() } : acc
  )
  writeAccounts(updated)
  logUserActivity(ADMIN_ACCOUNT.id, {
    actionType: 'ADMIN_STATUS_UPDATE',
    title: `Changed User Status to ${nextStatus}`,
    description: `Updated account ${target?.username || target?.email || userId} to ${nextStatus}.`,
    category: 'Admin Control',
    targetNav: 'users',
    targetLabel: 'Open User Registry',
    metadata: {
      targetUserId: userId,
      targetUser: target?.username || target?.email || userId,
      newStatus: nextStatus,
    },
  })
  const apiBase = getApiBaseUrl()
  if (apiBase) {
    fetch(`${apiBase}/api/admin/users/${encodeURIComponent(userId)}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    }).catch(() => {})
  }
  return getAllRegisteredUsers()
}

export function warnUserAccount(userId, reason = 'Policy / Profile compliance warning') {
  const cleanReason = reason.trim() || 'Official Admin Warning'
  const target = readAccounts().find((acc) => acc.id === userId)
  const updated = readAccounts().map((acc) => {
    if (acc.id !== userId) return acc
    const warnings = Array.isArray(acc.warnings) ? acc.warnings : []
    return {
      ...acc,
      status: acc.status === 'Suspended' ? 'Suspended' : 'Warned',
      warnings: [
        {
          id: `WRN-${Date.now()}`,
          reason: cleanReason,
          issuedAt: new Date().toISOString(),
        },
        ...warnings,
      ],
      updatedAt: new Date().toISOString(),
    }
  })
  writeAccounts(updated)
  logUserActivity(ADMIN_ACCOUNT.id, {
    actionType: 'ADMIN_WARN_USER',
    title: 'Issued Official Warning',
    description: `Warned ${target?.username || target?.email || userId}: ${cleanReason}`,
    category: 'Admin Control',
    targetNav: 'users',
    targetLabel: 'Open User Registry',
    metadata: {
      targetUserId: userId,
      targetUser: target?.username || target?.email || userId,
      reason: cleanReason,
    },
  })
  const apiBase = getApiBaseUrl()
  if (apiBase) {
    fetch(`${apiBase}/api/admin/users/${encodeURIComponent(userId)}/warn`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: cleanReason }),
    }).catch(() => {})
  }
  return getAllRegisteredUsers()
}

function eraseLocalUserFootprint(targetUser) {
  if (!targetUser) return
  const userId = targetUser.id

  // 1. Release username handle
  if (targetUser.username) {
    releaseUnifiedUsername(targetUser.username)
  }

  // 2. Remove from local accounts list
  const nextAccounts = readAccounts().filter((acc) => acc.id !== userId)
  writeAccounts(nextAccounts)

  // 3. Erase user's vault documents, activity logs, notifications, approved records, and active session
  try {
    const vaultRaw = localStorage.getItem('sv_unified_vault_v1')
    if (vaultRaw) {
      const vaultList = JSON.parse(vaultRaw)
      if (Array.isArray(vaultList)) {
        localStorage.setItem(
          'sv_unified_vault_v1',
          JSON.stringify(vaultList.filter((d) => d.ownerId !== userId))
        )
        window.dispatchEvent(new Event('sv_vault_changed'))
      }
    }
  } catch {
    // Ignore storage errors
  }

  for (const mapKey of [
    'sv_user_activity_log_v1',
    'sv_notifications_v1',
    'sv_notifications_read_v1',
    'sv_notifications_dismissed_v1',
    'sv_approved_records_v1',
  ]) {
    try {
      const raw = localStorage.getItem(mapKey)
      if (raw) {
        const obj = JSON.parse(raw)
        if (obj && typeof obj === 'object' && userId in obj) {
          delete obj[userId]
          localStorage.setItem(mapKey, JSON.stringify(obj))
        }
      }
    } catch {
      // Ignore storage errors
    }
  }

  const active = getActiveSession()
  if (active && active.id === userId) {
    try {
      localStorage.removeItem(SESSION_KEY)
      sessionStorage.removeItem(SESSION_KEY)
    } catch {
      // Ignore storage errors
    }
  }
}

export function deleteUserAccount(userId) {
  const target = readAccounts().find((acc) => acc.id === userId)
  if (target) {
    eraseLocalUserFootprint(target)
  } else {
    writeAccounts(readAccounts().filter((acc) => acc.id !== userId))
  }
  logUserActivity(ADMIN_ACCOUNT.id, {
    actionType: 'ADMIN_DELETE_USER',
    title: 'Deleted Platform User',
    description: `Erased account ${target?.username || target?.email || userId} and all login details.`,
    category: 'Admin Control',
    targetNav: 'users',
    targetLabel: 'Open User Registry',
    metadata: {
      deletedUserId: userId,
      deletedUser: target?.username || target?.email || userId,
      role: target?.roleName || target?.role || '—',
    },
  })
  const apiBase = getApiBaseUrl()
  if (apiBase) {
    const emailParam = target?.email ? `?email=${encodeURIComponent(target.email)}` : ''
    fetch(`${apiBase}/api/admin/users/${encodeURIComponent(userId)}${emailParam}`, {
      method: 'DELETE',
    }).catch(() => {})
  }
  return getAllRegisteredUsers()
}

export async function deleteUserAccountAsync(userId) {
  const target = readAccounts().find((acc) => acc.id === userId)
  if (target) {
    eraseLocalUserFootprint(target)
  } else {
    writeAccounts(readAccounts().filter((acc) => acc.id !== userId))
  }
  logUserActivity(ADMIN_ACCOUNT.id, {
    actionType: 'ADMIN_DELETE_USER',
    title: 'Deleted Platform User',
    description: `Erased account ${target?.username || target?.email || userId} and all login details from platform and database.`,
    category: 'Admin Control',
    targetNav: 'users',
    targetLabel: 'Open User Registry',
    metadata: {
      deletedUserId: userId,
      deletedUser: target?.username || target?.email || userId,
      role: target?.roleName || target?.role || '—',
    },
  })
  const apiBase = getApiBaseUrl()
  let backendDeleted = !apiBase
  let backendError = ''
  if (apiBase) {
    try {
      const emailParam = target?.email ? `?email=${encodeURIComponent(target.email)}` : ''
      const res = await fetch(`${apiBase}/api/admin/users/${encodeURIComponent(userId)}${emailParam}`, {
        method: 'DELETE',
      })
      if (res.ok || res.status === 404) {
        backendDeleted = true
      } else {
        backendError = `Backend returned HTTP ${res.status}`
      }
    } catch {
      backendError = 'Backend unreachable (server may be waking up). Please click Refresh and retry delete.'
    }
  }
  return { users: getAllRegisteredUsers(), backendDeleted, backendError }
}

export async function verifyActiveSessionStillExistsAsync() {
  const active = getActiveSession()
  if (!active || active.role === 'admin') return { valid: true, session: active }
  const apiBase = getApiBaseUrl()
  if (!apiBase) return { valid: true, session: active }
  try {
    const emailParam = active.email ? `?email=${encodeURIComponent(active.email)}` : ''
    const res = await fetch(
      `${apiBase}/api/users/${encodeURIComponent(active.id)}/session-check${emailParam}`
    )
    if (res.status === 404) {
      eraseLocalUserFootprint(active)
      return { valid: false, deleted: true }
    }
    if (res.ok) {
      const fresh = await res.json()
      const nextSession = {
        ...active,
        status: fresh.status || active.status,
        warnings: fresh.warnings || active.warnings || [],
        profile: { ...(active.profile || {}), ...(fresh.profile || {}) },
        updatedAt: fresh.updatedAt || active.updatedAt,
      }
      try {
        if (localStorage.getItem(SESSION_KEY)) {
          localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession))
        } else {
          sessionStorage.setItem(SESSION_KEY, JSON.stringify(nextSession))
        }
      } catch {
        // Ignore storage errors
      }
      return { valid: true, session: nextSession }
    }
  } catch {
    // Ignore transient network errors
  }
  return { valid: true, session: active }
}

let inFlightSyncPromise = null
let lastSyncAt = 0

export async function syncUsersFromBackend(force = false) {
  const apiBase = getApiBaseUrl()
  if (!apiBase) {
    return { users: getAllRegisteredUsers(), backendStatus: 'not_configured', apiBase: '' }
  }
  if (!force && inFlightSyncPromise) {
    return inFlightSyncPromise
  }
  if (!force && Date.now() - lastSyncAt < 3000) {
    const cached = getAllRegisteredUsers()
    if (cached.length > 0) {
      return { users: cached, backendStatus: 'connected', apiBase }
    }
  }

  inFlightSyncPromise = (async () => {
    try {
      const res = await fetch(`${apiBase}/api/admin/users`)
      if (!res.ok) {
        return { users: getAllRegisteredUsers(), backendStatus: 'error', apiBase }
      }
      const remoteUsers = await res.json()
      if (!Array.isArray(remoteUsers)) {
        return { users: getAllRegisteredUsers(), backendStatus: 'error', apiBase }
      }

      // Backend DB is the authoritative source of truth:
      // erase any stale local accounts that were deleted from the database.
      const localUsers = readAccounts()
      const localById = new Map(localUsers.map((u) => [u.id, u]))
      const remoteIds = new Set(remoteUsers.map((u) => u.id))
      const remoteEmails = new Set(remoteUsers.map((u) => normalizeIdentifier(u.email)))
      for (const localU of localUsers) {
        if (!remoteIds.has(localU.id) && !remoteEmails.has(normalizeIdentifier(localU.email))) {
          eraseLocalUserFootprint(localU)
        }
      }

      // Preserve any already-fetched file dataUrls from local cache when merging lightweight list items
      const mergedRemote = remoteUsers.map((ru) => {
        const localMatch = localById.get(ru.id)
        if (!localMatch?.profile) return ru
        const nextProfile = { ...(ru.profile || {}) }
        for (const [k, v] of Object.entries(nextProfile)) {
          if (v && typeof v === 'object' && v.hasFile && !v.dataUrl && localMatch.profile[k]?.dataUrl) {
            nextProfile[k] = { ...v, dataUrl: localMatch.profile[k].dataUrl }
          }
        }
        return { ...ru, profile: nextProfile }
      })

      const sorted = mergedRemote.sort((a, b) =>
        String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
      )
      writeAccounts(sorted, false)
      lastSyncAt = Date.now()
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('sv_users_synced'))
      }
      return { users: sorted, backendStatus: 'connected', apiBase }
    } catch {
      return { users: getAllRegisteredUsers(), backendStatus: 'offline', apiBase }
    } finally {
      inFlightSyncPromise = null
    }
  })()

  return inFlightSyncPromise
}

export async function fetchFullUserDetailsAsync(userId) {
  const local = readAccounts().find((a) => a.id === userId) || null
  const apiBase = getApiBaseUrl()
  if (!apiBase || !userId) return local
  try {
    const res = await fetch(`${apiBase}/api/users/${encodeURIComponent(userId)}`)
    if (!res.ok) return local
    const fullUser = await res.json()
    const updated = readAccounts().map((a) => (a.id === userId ? { ...a, ...fullUser } : a))
    writeAccounts(updated, false)
    return fullUser
  } catch {
    return local
  }
}

export function updateUserAccountProfile(userId, updatedProfile) {
  const updated = readAccounts().map((acc) =>
    acc.id === userId
      ? { ...acc, profile: { ...acc.profile, ...updatedProfile }, updatedAt: new Date().toISOString() }
      : acc
  )
  writeAccounts(updated)
  const apiBase = getApiBaseUrl()
  if (apiBase) {
    fetch(`${apiBase}/api/users/${encodeURIComponent(userId)}/profile`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profile: updatedProfile }),
    }).catch(() => {})
  }
  logUserActivity(userId, {
    actionType: 'PROFILE_UPDATED',
    title: 'Updated Profile Information',
    description: `Updated ${Object.keys(updatedProfile || {}).length} profile field(s).`,
    category: 'Profile',
    targetNav: 'portfolio',
    targetLabel: 'View My Portfolio',
    metadata: {
      updatedFields: Object.keys(updatedProfile || {}).join(', ') || 'Profile',
      ...updatedProfile,
    },
  })

  const currentSession = getActiveSession()
  if (currentSession && currentSession.id === userId) {
    const nextSession = {
      ...currentSession,
      profile: { ...currentSession.profile, ...updatedProfile },
    }
    try {
      if (localStorage.getItem(SESSION_KEY)) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession))
      } else {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(nextSession))
      }
    } catch {
      // Ignore storage errors
    }
    return nextSession
  }
  return null
}

export async function verifyTargetAccountAsync(
  verifierUser,
  targetUserId,
  decision,
  remarks = ''
) {
  const accounts = readAccounts()
  const target = accounts.find((acc) => acc.id === targetUserId)
  if (!target) {
    return { ok: false, error: 'Target account not found.' }
  }
  if (!canVerifyAccount(verifierUser, target)) {
    return {
      ok: false,
      error: 'You are not authorized to verify this account under the platform hierarchy.',
    }
  }

  const now = new Date().toISOString()
  const verifierName =
    verifierUser?.profile?.fullName ||
    verifierUser?.profile?.nodalOfficerName ||
    verifierUser?.username ||
    verifierUser?.email ||
    'Authorized Verifier'

  const verificationPatch = {
    accountVerificationStatus: decision,
    verifiedBy: {
      id: verifierUser.id,
      name: verifierName,
      role: verifierUser.role,
      roleName: verifierUser.roleName || verifierUser.role,
      adminTier: verifierUser.profile?.adminTier || null,
    },
    verifiedAt: now,
    verificationRemarks: (remarks || '').trim(),
  }

  const updated = accounts.map((acc) =>
    acc.id === targetUserId
      ? {
          ...acc,
          profile: { ...(acc.profile || {}), ...verificationPatch },
          updatedAt: now,
        }
      : acc
  )
  writeAccounts(updated)

  logUserActivity(verifierUser.id, {
    actionType: decision === 'Verified' ? 'ACCOUNT_VERIFIED' : 'ACCOUNT_REJECTED',
    title: `${decision === 'Verified' ? 'Verified' : 'Rejected'} ${target.roleName} Account`,
    description: `${decision} ${target.username || target.email}${
      target.profile?.adminTier ? ` (${target.profile.adminTier})` : ''
    }.`,
    category: verifierUser.role === 'admin' ? 'Admin Control' : 'System',
    targetNav: 'verifications',
    targetLabel: 'Open Account Verifications',
    metadata: {
      targetUserId: target.id,
      targetUsername: target.username,
      targetRole: target.roleName,
      targetTier: target.profile?.adminTier || '—',
      state: target.profile?.state || '—',
      district: target.profile?.district || '—',
      decision,
      remarks: (remarks || '').trim() || '—',
    },
  })

  const apiBase = getApiBaseUrl()
  if (apiBase) {
    try {
      await fetch(`${apiBase}/api/users/${encodeURIComponent(targetUserId)}/profile`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile: verificationPatch }),
      })
    } catch {
      // Local update succeeded; backend sync will reconcile
    }
  }

  return { ok: true, users: getAllRegisteredUsers() }
}

export async function refreshActiveSessionFromBackend() {
  const currentSession = getActiveSession()
  if (!currentSession) return null
  const { users, backendStatus } = await syncUsersFromBackend()
  const fresh = users.find(
    (u) =>
      u.id === currentSession.id ||
      (u.email && u.email === currentSession.email) ||
      (u.username && u.username === currentSession.username)
  )
  if (!fresh) return { session: currentSession, backendStatus }

  const nextSession = {
    ...currentSession,
    status: fresh.status || currentSession.status,
    warnings: fresh.warnings || currentSession.warnings || [],
    profile: { ...(currentSession.profile || {}), ...(fresh.profile || {}) },
    updatedAt: fresh.updatedAt || currentSession.updatedAt,
  }
  try {
    if (localStorage.getItem(SESSION_KEY)) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession))
    } else {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(nextSession))
    }
  } catch {
    // Ignore storage errors
  }
  return { session: nextSession, backendStatus }
}

export function validateStrongPassword(password = '') {
  if (password.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters long.' }
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: 'Password must include at least 1 uppercase letter.' }
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, message: 'Password must include at least 1 lowercase letter.' }
  }
  if (!/\d/.test(password)) {
    return { valid: false, message: 'Password must include at least 1 number.' }
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return { valid: false, message: 'Password must include at least 1 special character.' }
  }
  return { valid: true, message: 'Strong password' }
}

