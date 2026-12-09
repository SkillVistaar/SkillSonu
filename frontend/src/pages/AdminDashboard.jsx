import { useState } from 'react'
import { Activity } from 'lucide-react'
import DashboardShell from '../components/DashboardShell'

const ADMIN_NAV = [
  { id: 'overview', label: 'Command Workspace', icon: Activity },
]

export default function AdminDashboard({ adminUser, onSignOut, onBackPortal }) {
  const [activeNav, setActiveNav] = useState('overview')

  return (
    <DashboardShell
      theme="dark"
      brandTitle="SkillVistaar"
      brandSubtitle="Central Command Center"
      roleBadge="ROOT ACCESS"
      user={adminUser}
      navItems={ADMIN_NAV}
      activeNav={activeNav}
      onSelectNav={setActiveNav}
      onBackHome={onBackPortal}
      onSignOut={onSignOut}
    >
      {/* Clean workspace ready for custom admin sections */}
      <div />
    </DashboardShell>
  )
}
