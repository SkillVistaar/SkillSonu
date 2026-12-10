import { useState } from 'react'
import { History, Home, ShieldCheck, Users } from 'lucide-react'
import DashboardShell from '../components/DashboardShell'
import AdminHomeSection from '../components/AdminHomeSection'
import AdminUsersSection from '../components/AdminUsersSection'
import UnifiedVaultSection from '../components/UnifiedVaultSection'
import ActivityHistorySection from '../components/ActivityHistorySection'

const ADMIN_NAV = [
  { id: 'overview', label: 'Home', icon: Home },
  { id: 'users', label: 'All Platform Users', icon: Users },
  { id: 'vault', label: 'Unified Vault', icon: ShieldCheck },
  { id: 'activity', label: 'Action History', icon: History },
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
      {activeNav === 'overview' ? (
        <AdminHomeSection adminUser={adminUser} onNavigate={setActiveNav} />
      ) : activeNav === 'users' ? (
        <AdminUsersSection />
      ) : activeNav === 'vault' ? (
        <UnifiedVaultSection user={adminUser} theme="dark" />
      ) : activeNav === 'activity' ? (
        <ActivityHistorySection user={adminUser} theme="dark" onNavigate={setActiveNav} />
      ) : (
        <AdminHomeSection adminUser={adminUser} onNavigate={setActiveNav} />
      )}
    </DashboardShell>
  )
}
