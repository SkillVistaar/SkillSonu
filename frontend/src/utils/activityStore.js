const ACTIVITY_STORAGE_KEY = 'sv_user_activity_log_v1'

export const ACTIVITY_CATEGORIES = [
  'Authentication',
  'Profile',
  'Unified Vault',
  'Admin Control',
  'Notifications',
  'System',
]

function readActivityMap() {
  try {
    const raw = localStorage.getItem(ACTIVITY_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : {}
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function writeActivityMap(map) {
  try {
    localStorage.setItem(ACTIVITY_STORAGE_KEY, JSON.stringify(map))
  } catch {
    // Ignore storage quota errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('sv_activity_changed'))
  }
}

export function logUserActivity(userOrId, entry) {
  const userId = typeof userOrId === 'string' ? userOrId : userOrId?.id
  if (!userId) return null

  const map = readActivityMap()
  const existing = Array.isArray(map[userId]) ? map[userId] : []
  const now = new Date().toISOString()

  const record = {
    id: `ACT-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    userId,
    actionType: entry.actionType || 'ACTION',
    title: entry.title || 'Platform Action',
    description: entry.description || '',
    category: entry.category || 'System',
    targetNav: entry.targetNav || 'overview',
    targetLabel: entry.targetLabel || 'Open Section',
    metadata: entry.metadata && typeof entry.metadata === 'object' ? entry.metadata : {},
    createdAt: entry.createdAt || now,
  }

  map[userId] = [record, ...existing].slice(0, 300)
  writeActivityMap(map)
  return record
}

export function getActivityForUser(user) {
  if (!user?.id) return []
  const map = readActivityMap()
  const list = Array.isArray(map[user.id]) ? map[user.id] : []
  return [...list].sort((a, b) =>
    String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
  )
}

export function clearActivityForUser(userId) {
  if (!userId) return
  const map = readActivityMap()
  map[userId] = []
  writeActivityMap(map)
}
