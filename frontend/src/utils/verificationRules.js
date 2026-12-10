export const VERIFICATION_REQUIRED_ROLES = new Set(['government', 'employer', 'institute'])

function norm(val) {
  return String(val || '').trim().toLowerCase()
}

export function getAccountVerificationStatus(user) {
  if (!user) return 'Pending Verification'
  if (!VERIFICATION_REQUIRED_ROLES.has(user.role)) return 'Verified'
  return user.profile?.accountVerificationStatus || 'Pending Verification'
}

export function isAccountVerified(user) {
  return getAccountVerificationStatus(user) === 'Verified'
}

export function getAuthorizedVerifiersLabel(targetUser) {
  if (!targetUser || !VERIFICATION_REQUIRED_ROLES.has(targetUser.role)) {
    return 'No verification required'
  }
  const state = targetUser.profile?.state
  const district = targetUser.profile?.district

  if (targetUser.role === 'government') {
    const tier = targetUser.profile?.adminTier
    if (tier === 'Central Government') {
      return 'SkillVistaar Admin only'
    }
    if (tier === 'State Government') {
      return 'Central Government or SkillVistaar Admin'
    }
    if (tier === 'District Government') {
      return `${state ? `${state} ` : 'Respective '}State Government, Central Government, or SkillVistaar Admin`
    }
    if (tier === 'Local Government') {
      return `${district ? `${district} ` : 'Respective '}District Government, ${state ? `${state} ` : 'Respective '}State Government, Central Government, or SkillVistaar Admin`
    }
    return 'Higher Government Authority or SkillVistaar Admin'
  }

  return `${district ? `${district} ` : 'Respective '}District Government, ${state ? `${state} ` : 'Respective '}State Government, Central Government, or SkillVistaar Admin`
}

export function canVerifyAccount(verifierUser, targetUser) {
  if (!verifierUser || !targetUser) return false
  if (verifierUser.id === targetUser.id) return false
  if (!VERIFICATION_REQUIRED_ROLES.has(targetUser.role)) return false

  if (verifierUser.role === 'admin') {
    return true
  }

  if (verifierUser.role !== 'government') {
    return false
  }

  // A Government verifier must itself be verified first
  if (!isAccountVerified(verifierUser)) {
    return false
  }

  const vTier = verifierUser.profile?.adminTier || ''
  const vState = norm(verifierUser.profile?.state)
  const vDistrict = norm(verifierUser.profile?.district)

  const tRole = targetUser.role
  const tTier = targetUser.profile?.adminTier || ''
  const tState = norm(targetUser.profile?.state)
  const tDistrict = norm(targetUser.profile?.district)

  if (tRole === 'government') {
    if (tTier === 'Central Government') {
      return false // Only Admin can verify Central Government
    }
    if (tTier === 'State Government') {
      return vTier === 'Central Government'
    }
    if (tTier === 'District Government') {
      if (vTier === 'Central Government') return true
      if (vTier === 'State Government') return Boolean(vState && tState && vState === tState)
      return false
    }
    if (tTier === 'Local Government') {
      if (vTier === 'Central Government') return true
      if (vTier === 'State Government') return Boolean(vState && tState && vState === tState)
      if (vTier === 'District Government') {
        return Boolean(vState && tState && vDistrict && tDistrict && vState === tState && vDistrict === tDistrict)
      }
      return false
    }
    return false
  }

  if (tRole === 'employer' || tRole === 'institute') {
    if (vTier === 'Central Government') return true
    if (vTier === 'State Government') return Boolean(vState && tState && vState === tState)
    if (vTier === 'District Government') {
      return Boolean(vState && tState && vDistrict && tDistrict && vState === tState && vDistrict === tDistrict)
    }
    return false
  }

  return false
}
