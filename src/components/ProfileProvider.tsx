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
  memberships: any[]
  ownProfile: Profile | null
  isTeamMember: boolean
  isOwner: boolean
  role: string | null
  loading: boolean
  refreshProfile: () => Promise<void>
  switchWorkspace: (companyId: string) => void
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined)

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [ownProfileState, setOwnProfileState] = useState<Profile | null>(null)
  const [membershipsState, setMembershipsState] = useState<any[]>([])
  const [activeCompanyId, setActiveCompanyId] = useState<string | null>(null)
  const [isTeamMember, setIsTeamMember] = useState(false)
  const [isOwner, setIsOwner] = useState(false)
  const [role, setRole] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const switchWorkspace = (companyId: string) => {
    localStorage.setItem('activeCompanyId', companyId)
    window.location.reload()
  }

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
      
      setOwnProfileState(ownProfile)

      // 2. Fetch active team memberships
      let { data: memberships } = await supabase
        .from('team_members')
        .select('id, profile_id, role, status, email, user_id, profiles(company_name, logo_url)')
        .or(`user_id.eq.${user.id},and(user_id.is.null,email.eq.${user.email?.toLowerCase()})`)
        .eq('status', 'active')
      
      setMembershipsState(memberships || [])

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
      // Check if we have a preferred company ID in local storage
      const storedActiveId = typeof window !== 'undefined' ? localStorage.getItem('activeCompanyId') : null
      
      const hasTeamMembership = memberships && memberships.length > 0
      const isProAdmin = ownProfile?.subscription_status === 'pro'

      // Logic:
      // 1. If storedActiveId exists and matches a membership or own profile, use it.
      // 2. Otherwise, if hasTeamMembership, use the first one (for collaborators).
      // 3. Otherwise, use own profile.
      
      let selectedCompanyId = ownProfile?.id || null
      let activeMembership = null

      if (storedActiveId) {
        if (storedActiveId === ownProfile?.id) {
          selectedCompanyId = ownProfile.id
        } else {
          activeMembership = memberships?.find(m => m.profile_id === storedActiveId)
          if (activeMembership) {
            selectedCompanyId = activeMembership.profile_id
          }
        }
      }

      // Default selection if no stored preference
      if (!selectedCompanyId || (!activeMembership && selectedCompanyId !== ownProfile?.id)) {
        if (hasTeamMembership && !isProAdmin) {
          activeMembership = memberships![0]
          selectedCompanyId = activeMembership.profile_id
        } else if (ownProfile) {
          selectedCompanyId = ownProfile.id
        }
      }

      if (selectedCompanyId === ownProfile?.id) {
        // OWN PROFILE CONTEXT
        const effectiveProfile = { 
          ...ownProfile,
          subscription_status: (ownProfile.subscription_status === 'pro' || isProByTeam) ? 'pro' : 'free'
        }
        setProfile(effectiveProfile)
        setActiveCompanyId(ownProfile.id)
        setIsTeamMember(false)
        setIsOwner(true)
        setRole('admin')
      } else if (selectedCompanyId) {
        // TEAM CONTEXT
        activeMembership = activeMembership || memberships?.find(m => m.profile_id === selectedCompanyId)
        
        if (activeMembership) {
          const { data: companyProfile, error: companyError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', activeMembership.profile_id)
            .single()

          if (!companyError && companyProfile && ownProfile) {
            const effectiveProfile = {
              ...companyProfile,
              full_name: ownProfile.full_name,
              email: ownProfile.email,
              id: ownProfile.id,
              subscription_status: (companyProfile.subscription_status === 'pro' || isProByTeam) ? 'pro' : 'free'
            }
            setProfile(effectiveProfile as Profile)
            setActiveCompanyId(companyProfile.id)
            setIsTeamMember(true)
            setIsOwner(false)
            setRole(activeMembership.role)
          }
        }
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
      memberships: membershipsState,
      ownProfile: ownProfileState,
      isTeamMember,
      isOwner,
      role,
      loading, 
      refreshProfile: fetchProfile,
      switchWorkspace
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
