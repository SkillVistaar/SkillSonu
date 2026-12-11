import { getAllRegisteredUsers } from './authStore'
import { canVerifyAccount, getAccountVerificationStatus } from './verificationRules'

const NOTIF_STORAGE_KEY = 'sv_notifications_v1'
const READ_STORAGE_KEY = 'sv_notifications_read_v1'
const DISMISSED_STORAGE_KEY = 'sv_notifications_dismissed_v1'

function readMap(key) {
  try {
    const raw = localStorage.getItem(key)
    const parsed = raw ? JSON.parse(raw) : {}
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function writeMap(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota errors
  }
}

function emitNotificationChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('sv_notifications_changed'))
  }
}

export function formatRelativeTime(isoString) {
  if (!isoString) return 'Just now'
  const ts = new Date(isoString).getTime()
  if (Number.isNaN(ts)) return 'Just now'
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000))
  if (diffSec < 60) return 'Just now'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin}m ago`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return `${diffHr}h ago`
  const diffDay = Math.floor(diffHr / 24)
  if (diffDay < 7) return `${diffDay}d ago`
  return new Date(ts).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
}

export function pushNotification(targetUserId, notification) {
  if (!targetUserId) return
  const store = readMap(NOTIF_STORAGE_KEY)
  const list = Array.isArray(store[targetUserId]) ? store[targetUserId] : []
  const item = {
    id: notification.id || `NTF-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: notification.title || 'Platform Notification',
    message: notification.message || '',
    category: notification.category || 'System',
    severity: notification.severity || 'info', // 'info' | 'success' | 'warning' | 'alert'
    targetNav: notification.targetNav || 'overview',
    actionLabel: notification.actionLabel || 'Open',
    createdAt: notification.createdAt || new Date().toISOString(),
  }
  // Deduplicate by id
  const filtered = list.filter((n) => n.id !== item.id)
  store[targetUserId] = [item, ...filtered].slice(0, 50)
  writeMap(NOTIF_STORAGE_KEY, store)
  emitNotificationChange()
}

function buildDerivedNotifications(user) {
  if (!user) return []
  const derived = []

  if (user.role === 'admin' || user.role === 'government') {
    const allUsers = getAllRegisteredUsers()
    for (const u of allUsers) {
      if (
        canVerifyAccount(user, u) &&
        getAccountVerificationStatus(u) === 'Pending Verification'
      ) {
        const displayName =
          u?.profile?.companyName ||
          u?.profile?.instituteName ||
          u?.profile?.nodalOfficerName ||
          u?.profile?.fullName ||
          u?.username ||
          u?.email
        derived.push({
          id: `verify-acct-${u.id}`,
          title: `Account Verification Needed: ${u.roleName}`,
          message: `${displayName}${u.profile?.adminTier ? ` (${u.profile.adminTier})` : ''} is awaiting your verification.`,
          category: 'Account Verification',
          severity: 'warning',
          targetNav: 'verifications',
          actionLabel: 'Verify Account',
          createdAt: u.createdAt || new Date().toISOString(),
        })
      }
    }
  }

  if (user.role === 'admin') {
    derived.push({
      id: 'sys-admin-ready',
      title: 'Command Center Active',
      message: 'Unified platform user registry and backend sync are ready.',
      category: 'System',
      severity: 'info',
      targetNav: 'users',
      actionLabel: 'Open User Registry',
      createdAt: user.createdAt || new Date().toISOString(),
    })

    const allUsers = getAllRegisteredUsers()
    for (const u of allUsers.slice(0, 10)) {
      const displayName =
        u?.profile?.fullName ||
        u?.profile?.companyName ||
        u?.profile?.instituteName ||
        u?.profile?.nodalOfficerName ||
        u?.username ||
        u?.email
      derived.push({
        id: `adm-reg-${u.id}`,
        title: `New ${u.roleName || u.role} Registered`,
        message: `${displayName} (${u.username || u.email}) joined the platform.`,
        category: 'User Registry',
        severity: 'success',
        targetNav: 'users',
        actionLabel: 'View in Registry',
        createdAt: u.createdAt || new Date().toISOString(),
      })
    }
    return derived
  }

  // Regular user derived notifications
  derived.push({
    id: `usr-welcome-${user.id}`,
    title: `Welcome to SkillVistaar, ${user.roleName || 'Member'}`,
    message: `Your account (${user.username || user.email}) is verified and active.`,
    category: 'Account',
    severity: 'success',
    targetNav: 'overview',
    actionLabel: 'Go to Overview',
    createdAt: user.createdAt || new Date().toISOString(),
  })

  if (user.updatedAt && user.createdAt && user.updatedAt !== user.createdAt) {
    derived.push({
      id: `usr-profile-upd-${user.id}-${user.updatedAt}`,
      title: 'Profile Updated',
      message: 'Your official profile details were updated and saved.',
      category: 'Profile',
      severity: 'info',
      targetNav: 'portfolio',
      actionLabel: 'View in Portfolio',
      createdAt: user.updatedAt,
    })
  }

  if (user.status === 'Suspended') {
    derived.push({
      id: `usr-suspended-${user.id}`,
      title: 'Account Suspended',
      message: 'Your account has been suspended by SkillVistaar Administration.',
      category: 'Compliance',
      severity: 'alert',
      targetNav: 'portfolio',
      actionLabel: 'View Account Status',
      createdAt: user.updatedAt || new Date().toISOString(),
    })
  }

  if (Array.isArray(user.warnings)) {
    for (const w of user.warnings) {
      derived.push({
        id: `usr-warn-${w.id}`,
        title: 'Official Admin Warning',
        message: w.reason || 'Policy / Profile compliance warning',
        category: 'Compliance',
        severity: 'warning',
        targetNav: 'portfolio',
        actionLabel: 'View Warning Details',
        createdAt: w.issuedAt || user.updatedAt || new Date().toISOString(),
      })
    }
  }

  return derived
}

export function getNotificationsForUser(user) {
  if (!user?.id) return []
  const store = readMap(NOTIF_STORAGE_KEY)
  const readMapData = readMap(READ_STORAGE_KEY)
  const dismissedMapData = readMap(DISMISSED_STORAGE_KEY)
  const readSet = new Set(Array.isArray(readMapData[user.id]) ? readMapData[user.id] : [])
  const dismissedSet = new Set(
    Array.isArray(dismissedMapData[user.id]) ? dismissedMapData[user.id] : []
  )

  const storedList = Array.isArray(store[user.id]) ? store[user.id] : []
  const derivedList = buildDerivedNotifications(user)

  const byId = new Map()
  for (const item of [...storedList, ...derivedList]) {
    if (!readSet.has(item.id) && !dismissedSet.has(item.id) && !byId.has(item.id)) {
      byId.set(item.id, {
        ...item,
        read: false,
      })
    }
  }

  return Array.from(byId.values()).sort((a, b) =>
    String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
  )
}

export function dismissNotification(userId, notificationId) {
  if (!userId || !notificationId) return
  const dismissedMapData = readMap(DISMISSED_STORAGE_KEY)
  const current = new Set(
    Array.isArray(dismissedMapData[userId]) ? dismissedMapData[userId] : []
  )
  current.add(notificationId)
  dismissedMapData[userId] = Array.from(current).slice(-300)
  writeMap(DISMISSED_STORAGE_KEY, dismissedMapData)
  emitNotificationChange()
}

export function markNotificationRead(userId, notificationId) {
  if (!userId || !notificationId) return
  const readMapData = readMap(READ_STORAGE_KEY)
  const current = new Set(Array.isArray(readMapData[userId]) ? readMapData[userId] : [])
  current.add(notificationId)
  readMapData[userId] = Array.from(current).slice(-200)
  writeMap(READ_STORAGE_KEY, readMapData)
  emitNotificationChange()
}

export function markAllNotificationsRead(user) {
  if (!user?.id) return
  const all = getNotificationsForUser(user)
  const readMapData = readMap(READ_STORAGE_KEY)
  const current = new Set(Array.isArray(readMapData[user.id]) ? readMapData[user.id] : [])
  for (const item of all) {
    current.add(item.id)
  }
  readMapData[user.id] = Array.from(current).slice(-200)
  writeMap(READ_STORAGE_KEY, readMapData)
  emitNotificationChange()
}
