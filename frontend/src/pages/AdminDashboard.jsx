import { useState } from 'react'
import { Activity, History, ShieldCheck, Users } from 'lucide-react'
import DashboardShell from '../components/DashboardShell'
import AdminUsersSection from '../components/AdminUsersSection'
import UnifiedVaultSection from '../components/UnifiedVaultSection'
import ActivityHistorySection from '../components/ActivityHistorySection'

const ADMIN_NAV = [
  { id: 'users', label: 'All Platform Users', icon: Users },
  { id: 'vault', label: 'Unified Vault', icon: ShieldCheck },
  { id: 'activity', label: 'Action History', icon: History },
  { id: 'overview', label: 'Command Workspace', icon: Activity },
]

export default function AdminDashboard({ adminUser, onSignOut, onBackPortal }) {
  const [activeNav, setActiveNav] = useState('users')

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
      {activeNav === 'users' ? (
        <AdminUsersSection />
      ) : activeNav === 'vault' ? (
        <UnifiedVaultSection user={adminUser} theme="dark" />
      ) : activeNav === 'activity' ? (
        <ActivityHistorySection user={adminUser} theme="dark" onNavigate={setActiveNav} />
      ) : (
        <div />
      )}
    </DashboardShell>
  )
}
