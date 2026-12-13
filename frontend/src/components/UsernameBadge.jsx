import { Shield, User } from 'lucide-react'
import { USER_TYPES } from '../data/userTypes'
import { stripRolePrefix } from '../utils/usernameSystem'

export default function UsernameBadge({ username = '', role = 'candidate', className = '' }) {
  const roleMeta = USER_TYPES.find((r) => r.id === role)
  const Icon = role === 'admin' ? Shield : roleMeta?.icon || User
  const clean = stripRolePrefix(username)

  return (
    <span className={`inline-flex items-center gap-1 font-mono ${className}`}>
      <Icon className="w-3.5 h-3.5 shrink-0 opacity-85" />
      <span>{clean || '—'}</span>
    </span>
  )
}
