'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { 
  LayoutDashboard, 
  FileText, 
  Users, 
  BarChart3, 
  Settings, 
  LogOut, 
  ChevronLeft, 
  ChevronRight,
  Menu,
  X,
  CreditCard,
  Building,
  Smartphone,
  ShieldCheck,
  CreditCard as PaymentIcon,
  HelpCircle,
  Zap,
  Briefcase,
  Layout,
  Bell,
  Search,
  User,
  ExternalLink
} from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { ThemeSwitcher } from './ThemeSwitcher'
import { useProfile } from './ProfileProvider'
import { cn } from '@/lib/utils'
import { NotificationCenter } from './NotificationCenter'

const MENU_SECTIONS = [
  {
    label: 'Stratégie',
    items: [
      { name: 'Tableau de bord', href: '/dashboard', icon: LayoutDashboard },
      { name: 'Analytiques', href: '/dashboard/analytics', icon: BarChart3 },
    ]
  },
  {
    label: 'Opérations',
    items: [
      { name: 'Documents', href: '/dashboard/invoices', icon: FileText },
      { name: 'CRM Clients', href: '/dashboard/clients', icon: Users },
      { name: 'Catalogue', href: '/dashboard/catalog', icon: Briefcase },
      { name: 'Pipeline', href: '/dashboard/pipeline', icon: Zap },
    ]
  },
  {
    label: 'Finance',
    items: [
      { name: 'Dépenses', href: '/dashboard/expenses', icon: Building },
    ]
  },
  {
    label: 'Réglages',
    items: [
      { name: 'Paramètres', href: '/dashboard/settings', icon: Settings },
    ]
  }
]

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [user, setUser] = useState<any>(null)
  const { profile, memberships, ownProfile, activeCompanyId, switchWorkspace } = useProfile()
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const [isWorkspaceOpen, setIsWorkspaceOpen] = useState(false)

  useEffect(() => {
    let isMounted = true
    const getUser = async () => {
      try {
        const { data: { user: currentUser } } = await supabase.auth.getUser()
        if (isMounted) {
          if (!currentUser) {
            router.push('/login')
            return
          }
          setUser(currentUser)
        }
      } catch (error) {
        console.error("Auth error:", error)
      }
    }
    getUser()
    return () => { isMounted = false }
  }, [supabase, router])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  const toggleSidebar = () => setCollapsed(!collapsed)

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors selection:bg-sky-500 selection:text-white">
      {/* Mobile Backdrop */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/40 backdrop-blur-md z-[60] lg:hidden animate-in fade-in duration-300"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
              <aside 
                className={cn(
                  "fixed inset-y-0 left-0 z-[70] flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-all duration-500 ease-in-out lg:translate-x-0 shadow-2xl lg:shadow-none overflow-x-hidden",
                  collapsed ? "w-16" : "w-60",
                  mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
                )}
              >
                {/* Logo Section */}
                <div className={cn(
                  "flex items-center h-20 border-b border-slate-50 dark:border-slate-800/50 justify-between transition-all shrink-0",
                  collapsed ? "px-2" : "px-6"
                )}>
                  <Link href="/dashboard" className={cn("flex items-center group min-w-0", collapsed ? "gap-0" : "gap-3")}>
                    <div className={cn(
                      "bg-sky-600 rounded-[1.25rem] flex items-center justify-center shadow-lg shadow-sky-600/20 group-hover:scale-105 transition-all overflow-hidden ring-4 ring-sky-500/10 shrink-0",
                      collapsed ? "w-10 h-10 mx-auto" : "w-11 h-11"
                    )}>
                      {profile?.logo_url ? (
                        <img src={profile.logo_url} alt="Logo" className="w-full h-full object-cover" />
                      ) : (
                        <Zap className="text-white fill-white" size={collapsed ? 16 : 18} />
                      )}
                    </div>
                    {!collapsed && (
                      <div className="flex flex-col min-w-0">
                           <span className="text-base font-black tracking-tighter leading-none text-slate-900 dark:text-white group-hover:text-sky-600 transition-colors truncate">{profile?.full_name || user?.email?.split('@')[0] || 'Utilisateur'}</span>
                      </div>
                    )}
                  </Link>
                  
                  {/* Desktop Toggle Button */}
                  {!collapsed && (
                    <button 
                      onClick={toggleSidebar}
                      className="hidden lg:flex items-center justify-center w-7 h-7 bg-slate-50 dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-sky-500/10 rounded-xl text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 transition-all border border-slate-100 dark:border-slate-700/50 shrink-0"
                      title="Réduire le menu"
                    >
                      <ChevronLeft size={16} strokeWidth={3} />
                    </button>
                  )}
                  
                  {collapsed && (
                    <button 
                      onClick={toggleSidebar}
                      className="hidden lg:flex absolute right-0 top-8 items-center justify-center w-6 h-6 bg-sky-600 text-white rounded-l-full shadow-lg hover:scale-110 transition-transform z-[80] border-y-2 border-l-2 border-white dark:border-slate-900"
                      title="Développer le menu"
                    >
                      <ChevronRight size={14} strokeWidth={4} />
                    </button>
                  )}

                <button 
                  onClick={() => setMobileMenuOpen(false)}
                  className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
    
                {/* Navigation */}
                <nav className="flex-1 px-3 py-6 space-y-7 overflow-y-auto custom-scrollbar overflow-x-hidden">
                 
                  {/* Workspace Switcher (Mini) */}
                  {memberships && memberships.length > 0 && !collapsed && (
                    <div className="px-3 mb-6">
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3 ml-1">Espace de travail</p>
                      <div className="space-y-1">
                        {/* Personal Workspace */}
                        <button 
                          onClick={() => switchWorkspace(ownProfile?.id || '')}
                          className={cn(
                            "w-full flex items-center gap-3 p-2 rounded-xl transition-all",
                            activeCompanyId === ownProfile?.id ? "bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-sm" : "hover:bg-slate-50 dark:hover:bg-slate-800/30 grayscale opacity-60 hover:grayscale-0 hover:opacity-100"
                          )}
                        >
                          <div className="w-8 h-8 bg-sky-100 dark:bg-sky-500/20 rounded-lg flex items-center justify-center text-sky-600 font-black text-xs shrink-0">
                            {ownProfile?.full_name?.[0] || 'P'}
                          </div>
                          <span className="text-[11px] font-black truncate">Personnel</span>
                          {activeCompanyId === ownProfile?.id && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-sky-500" />}
                        </button>

                        {/* Team Workspaces */}
                        {memberships.map((m) => (
                          <button 
                            key={m.id}
                            onClick={() => switchWorkspace(m.profile_id)}
                            className={cn(
                              "w-full flex items-center gap-3 p-2 rounded-xl transition-all",
                              activeCompanyId === m.profile_id ? "bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-sm" : "hover:bg-slate-50 dark:hover:bg-slate-800/30 grayscale opacity-60 hover:grayscale-0 hover:opacity-100"
                            )}
                          >
                            <div className="w-8 h-8 bg-indigo-100 dark:bg-indigo-500/20 rounded-lg flex items-center justify-center text-indigo-600 font-black text-xs shrink-0 overflow-hidden">
                              {m.profiles?.logo_url ? (
                                <img src={m.profiles.logo_url} className="w-full h-full object-cover" />
                              ) : (
                                m.profiles?.company_name?.[0] || 'T'
                              )}
                            </div>
                            <span className="text-[11px] font-black truncate">{m.profiles?.company_name}</span>
                            {activeCompanyId === m.profile_id && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-sky-500" />}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {MENU_SECTIONS.map((section) => (

                  <div key={section.label} className="space-y-1">
                    
                    <div className="space-y-1">
                      {section.items.map((item) => {
                        const isActive = pathname === item.href || (pathname.startsWith(item.href) && item.href !== '/dashboard')
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                              "flex items-center gap-3 px-3 py-3 rounded-2xl transition-all group relative min-w-0",
                              isActive 
                                ? "bg-slate-900 dark:bg-sky-600 text-white dark:text-slate-950 shadow-xl shadow-slate-900/10 dark:shadow-sky-600/20" 
                                : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200"
                            )}
                            title={collapsed ? item.name : undefined}
                            onClick={() => setMobileMenuOpen(false)}
                          >
                            <div className={cn(
                              "transition-transform group-hover:scale-110 shrink-0 flex items-center justify-center",
                              collapsed ? "mx-auto" : "",
                              isActive ? "text-sky-400 dark:text-slate-950" : "text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white"
                            )}>
                              <item.icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                            </div>
                            {!collapsed && <span className="font-bold text-sm tracking-tight truncate">{item.name}</span>}
                            {isActive && !collapsed && (
                              <div className="ml-auto w-1 h-5 rounded-full bg-sky-500 dark:bg-slate-950 animate-in slide-in-from-right duration-300 shrink-0" />
                            )}
                            {collapsed && (
                              <div className="absolute left-full ml-4 px-3 py-2 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 whitespace-nowrap shadow-xl">
                                {item.name}
                              </div>
                            )}
                          </Link>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </nav>
    
            {/* Bottom Section - Empty but kept for structure */}
            
          </aside>
    
          {/* Main Content Area */}
            <div 
              className={cn(
                "flex-1 flex flex-col min-w-0 min-h-screen transition-all duration-500 ease-in-out",
                collapsed ? "lg:pl-16" : "lg:pl-60"
              )}
            >
          {/* Top Header */}
            <header className="h-20 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md flex items-center justify-between px-6 lg:px-10 sticky top-0 z-50">
              <div className="flex items-center gap-4 lg:gap-8">
                <button 
                  onClick={() => setMobileMenuOpen(true)}
                  className="p-3 bg-slate-100 dark:bg-slate-900 rounded-2xl text-slate-600 dark:text-slate-400 lg:hidden hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                >
                  <Menu size={20} />
                </button>
    
                {/* Search Bar */}
                <div className="hidden md:flex items-center gap-3 px-6 py-3 bg-slate-50 dark:bg-slate-900 rounded-[1.5rem] border border-slate-200 dark:border-slate-800 w-64 lg:w-96 group focus-within:border-sky-500/50 focus-within:ring-4 focus-within:ring-sky-500/5 transition-all">

                <Search size={18} className="text-slate-400 group-focus-within:text-sky-500 transition-colors" />
                <input 
                  type="text" 
                  placeholder="Rechercher une facture, un client..." 
                  className="bg-transparent border-none focus:outline-none text-sm w-full placeholder:text-slate-400 font-bold"
                />
              </div>
            </div>

          <div className="flex items-center gap-2 lg:gap-6">
              <div className="hidden sm:flex items-center gap-2 pr-2 border-r border-slate-200 dark:border-slate-800">
                 <ThemeSwitcher />
                 <NotificationCenter userId={user?.id} />
              </div>

            <div className="flex items-center gap-4 pl-2">
              <Link 
                href="/dashboard/settings"
                className="flex items-center gap-3 p-1.5 pr-4 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-900 transition-all group border border-transparent hover:border-slate-200 dark:hover:border-slate-800"
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 flex items-center justify-center text-white dark:text-slate-900 font-black shadow-lg shadow-slate-900/10 group-hover:scale-105 transition-transform overflow-hidden ring-2 ring-transparent group-hover:ring-sky-500/50">
                   {profile?.logo_url ? (
                    <img src={profile.logo_url} alt="Logo" className="w-full h-full object-cover" />
                  ) : (
                    user?.email?.[0].toUpperCase() || 'U'
                  )}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-black truncate text-slate-900 dark:text-white leading-tight">
                    {profile?.company_name || user?.email?.split('@')[0]}
                  </p>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] flex items-center gap-1.5">
                    {profile?.subscription_status === 'pro' ? <><span className="w-1.5 h-1.5 rounded-full bg-sky-500" /> 💎 Premium</> : <><span className="w-1.5 h-1.5 rounded-full bg-slate-300" /> Plan Gratuit</>}
                  </p>
                </div>
              </Link>

              <button 
                onClick={handleSignOut}
                className="p-3 rounded-2xl text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all flex items-center gap-2 border border-transparent hover:border-red-100 dark:hover:border-red-500/20"
                title="Déconnexion"
              >
                <LogOut size={20} />
                <span className="hidden lg:block text-[10px] font-black uppercase tracking-widest">Quitter</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-12 bg-slate-50/50 dark:bg-slate-950/20">
          <div className="max-w-[1400px] mx-auto">
            {children}
          </div>
        </main>

        <footer className="py-12 px-6 lg:px-12 border-t border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-950/50">
          <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-4">
               <div className="w-8 h-8 bg-sky-600 rounded-lg flex items-center justify-center text-white">
                  <Zap size={16} />
               </div>
               <p className="text-[10px] font-black tracking-[0.1em] text-slate-400">
                SmartDevis &copy; {new Date().getFullYear()} &bull; CRM system
              </p>
            </div>
            <div className="flex items-center gap-10 text-[9px] font-black tracking-[0.2em] text-slate-400">
              <Link href="/cgu" className="hover:text-sky-600 transition-colors">CGU</Link>
              <Link href="/confidentialite" className="hover:text-sky-600 transition-colors">Confidentialité</Link>
              <Link href="/securite" className="hover:text-sky-600 transition-colors">Sécurité</Link>
              <div className="flex items-center gap-2 px-3 py-1 bg-slate-100 dark:bg-slate-900 rounded-full text-slate-500">
                 <ShieldCheck size={10} className="text-sky-500" /> SSL SECURE
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}
