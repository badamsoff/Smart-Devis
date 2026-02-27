'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'

interface Profile {
  id: string
  company_name: string | null
  full_name: string | null
  email: string | null
  phone: string | null
  address: string | null
  tax_id: string | null
  currency: string
  default_vat: number
  website: string | null
  logo_url: string | null
  payment_info: string | null
  subscription_status: string | null
}

interface ProfileContextType {
  profile: Profile | null
  activeCompanyId: string | null
  isTeamMember: boolean
  role: string | null
  loading: boolean
  refreshProfile: () => Promise<void>
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined)

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [activeCompanyId, setActiveCompanyId] = useState<string | null>(null)
  const [isTeamMember, setIsTeamMember] = useState(false)
  const [role, setRole] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const fetchProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        setProfile(null)
        setActiveCompanyId(null)
        setLoading(false)
        return
      }

      // 1. Fetch user's OWN profile
      const { data: ownProfile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      // 2. Fetch active team memberships
      // Try by user_id first, then by email if user_id is null
      let { data: memberships } = await supabase
        .from('team_members')
        .select('id, profile_id, role, status, email, user_id')
        .or(`user_id.eq.${user.id},and(user_id.is.null,email.eq.${user.email?.toLowerCase()})`)
        .eq('status', 'active')

      // If we found memberships by email where user_id is null, link them!
      const unlinkedMemberships = memberships?.filter(m => !m.user_id && m.email === user.email?.toLowerCase())
      if (unlinkedMemberships && unlinkedMemberships.length > 0) {
        for (const m of unlinkedMemberships) {
          await supabase
            .from('team_members')
            .update({ user_id: user.id })
            .eq('id', m.id)
        }
        // Refresh memberships after linking
        const { data: updatedMemberships } = await supabase
          .from('team_members')
          .select('id, profile_id, role, status, email, user_id')
          .eq('user_id', user.id)
          .eq('status', 'active')
        memberships = updatedMemberships
      }

      // 3. Check if any team they belong to is PRO
      let isProByTeam = false
      if (memberships && memberships.length > 0) {
        const { data: teams } = await supabase
          .from('profiles')
          .select('subscription_status')
          .in('id', memberships.map(m => m.profile_id))
        
        isProByTeam = teams?.some(t => t.subscription_status === 'pro') || false
      }

        // 4. Determine effective profile and active company
        // If user is a member of a team and their own profile is incomplete (no company name), 
        // or if they are strictly a member (no own profile), use the team profile.
        const isStrictMember = !ownProfile || (!ownProfile.company_name && memberships && memberships.length > 0)

        if (ownProfile && !isStrictMember) {
          const effectiveProfile = { 
            ...ownProfile,
            subscription_status: (ownProfile.subscription_status === 'pro' || isProByTeam) ? 'pro' : 'free'
          }
          setProfile(effectiveProfile)
          setActiveCompanyId(ownProfile.id)
          setIsTeamMember(false)
          setRole('admin')
        } else if (memberships && memberships.length > 0) {
          const { data: companyProfile, error: companyError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', memberships[0].profile_id)
            .single()

          if (!companyError && companyProfile) {
            const effectiveProfile = {
              ...companyProfile,
              subscription_status: (companyProfile.subscription_status === 'pro' || isProByTeam) ? 'pro' : 'free'
            }
            setProfile(effectiveProfile)
            setActiveCompanyId(companyProfile.id)
            setIsTeamMember(true)
            setRole(memberships[0].role)
          }
        } else if (ownProfile) {
          // Fallback to own profile even if incomplete
          setProfile(ownProfile)
          setActiveCompanyId(ownProfile.id)
          setIsTeamMember(false)
          setRole('admin')
        }

    } catch (error) {
      console.error('Error fetching profile:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProfile()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      fetchProfile()
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  return (
    <ProfileContext.Provider value={{ 
      profile, 
      activeCompanyId,
      isTeamMember,
      role,
      loading, 
      refreshProfile: fetchProfile 
    }}>
      {children}
    </ProfileContext.Provider>
  )
}

export function useProfile() {
  const context = useContext(ProfileContext)
  if (context === undefined) {
    throw new Error('useProfile must be used within a ProfileProvider')
  }
  return context
}
