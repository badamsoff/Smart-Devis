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
  Briefcase
} from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { ThemeSwitcher } from './ThemeSwitcher'
import { useProfile } from './ProfileProvider'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { name: 'Tableau de bord', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Factures & Devis', href: '/dashboard/invoices', icon: FileText },
  { name: 'Clients', href: '/dashboard/clients', icon: Users },
  { name: 'Analyses', href: '/dashboard/analytics', icon: BarChart3 },
  { name: 'Paiements', href: '/dashboard/payments', icon: CreditCard },
  { name: 'Paramètres', href: '/dashboard/settings', icon: Settings },
]

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [userDrawerOpen, setUserDrawerOpen] = useState(false)
  const [user, setUser] = useState<any>(null)
  const { profile } = useProfile()
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }
      setUser(user)
    }
    getUser()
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
                      "fixed inset-y-0 left-0 z-[70] flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-all duration-500 ease-in-out lg:translate-x-0 shadow-2xl lg:shadow-none",
                      collapsed ? "w-20" : "w-52",
                      mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
                    )}
                  >
              {/* Logo Section */}
              <div className="flex items-center justify-between h-20 px-4 mb-2">
                <Link href="/dashboard" className="flex items-center gap-2.5 group">
                  <div className="min-w-10 h-10 bg-sky-600 rounded-xl flex items-center justify-center shadow-lg shadow-sky-600/20 group-hover:scale-105 transition-transform overflow-hidden">
                    {profile?.logo_url ? (
                      <img src={profile.logo_url} alt="Logo" className="w-full h-full object-cover" />
                      ) : (
                        <Zap className="text-slate-950 fill-slate-950" size={18} />
                      )}
                    </div>
                  {!collapsed && (
                    <span className="text-xl font-bold tracking-tight whitespace-nowrap bg-gradient-to-r from-slate-900 to-slate-500 dark:from-white dark:to-slate-400 bg-clip-text text-transparent">
                      {profile?.company_name || 'SmartDevis'}
                    </span>
                  )}
                </Link>
                <button 
                  onClick={() => setMobileMenuOpen(false)}
                  className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
                >
                  <X size={18} />
                </button>
              </div>


            {/* Navigation */}
            <nav className="flex-1 px-3 py-2 space-y-1.5 overflow-y-auto custom-scrollbar">
              {NAV_ITEMS.map((item) => {
                const isActive = pathname === item.href || (pathname.startsWith(item.href) && item.href !== '/dashboard')
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 px-3.5 py-3 rounded-xl transition-all group relative",
                        isActive 
                          ? "bg-slate-950 dark:bg-sky-600 text-white dark:text-slate-950 shadow-lg shadow-slate-900/10 dark:shadow-sky-600/10" 
                          : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200"
                      )}
                      title={collapsed ? item.name : undefined}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <div className={cn(
                        "transition-transform group-hover:scale-105",
                        isActive ? "text-white" : "text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white"
                      )}>
                        <item.icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                      </div>
                      {!collapsed && <span className="font-bold text-xs tracking-tight">{item.name}</span>}
                      {isActive && !collapsed && (
                        <ChevronRight size={12} className="ml-auto opacity-50" />
                      )}
                    </Link>
                  )
                })}
            </nav>

            {/* Footer Sidebar */}
            <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                  <button 
                    onClick={() => setUserDrawerOpen(true)}
                    className={cn(
                      "w-full bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex items-center transition-all text-left group mb-4 overflow-hidden",
                      collapsed ? "p-1.5 justify-center" : "p-2.5 gap-3 hover:border-sky-600/50"
                    )}
                  >
                    <div className="relative shrink-0 flex items-center justify-center">
                      <div className={cn(
                        "rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center text-white font-bold shadow-lg group-hover:scale-105 transition-transform overflow-hidden",
                        collapsed ? "w-12 h-12 text-lg" : "w-10 h-10 text-sm"
                      )}>
                      {profile?.logo_url ? (
                        <img src={profile.logo_url} alt="Logo" className="w-full h-full object-cover" />
                      ) : (
                        user?.email?.[0].toUpperCase() || 'U'
                      )}
                    </div>
                    {!collapsed && (
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white dark:border-slate-800 rounded-full flex items-center justify-center text-white">
                        <ShieldCheck size={8} />
                      </div>
                    )}
                  </div>
                {!collapsed && (
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-bold truncate text-slate-900 dark:text-white uppercase tracking-tight">{profile?.company_name || user?.email?.split('@')[0]}</p>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                      {profile?.subscription_status === 'pro' ? 'Premium' : 'Gratuit'}
                    </p>
                  </div>
                )}
              </button>

              <div className="flex items-center justify-between gap-1 px-1">
                {!collapsed && <ThemeSwitcher />}
                
                <div className={cn(
                  "flex items-center gap-1",
                  collapsed && "flex-col w-full"
                )}>
                  {collapsed && <ThemeSwitcher />}
                  <button 
                    onClick={() => router.push('/dashboard/settings')}
                    className="p-2.5 rounded-xl text-slate-400 hover:text-sky-600 hover:bg-sky-50 dark:hover:bg-sky-500/10 transition-all"
                    title="Réglages"
                  >
                    <Settings size={20} />
                  </button>
                  <button 
                    onClick={handleSignOut}
                    className="p-2.5 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all"
                    title="Déconnexion"
                  >
                    <LogOut size={20} />
                  </button>
                </div>
              </div>

              <button 
                onClick={toggleSidebar}
                className="hidden lg:flex w-full items-center justify-center py-3 mt-3 text-slate-300 hover:text-slate-500 dark:hover:text-slate-200 transition-colors"
              >
                {collapsed ? <ChevronRight size={24} /> : <ChevronLeft size={24} />}
              </button>
            </div>
          </aside>

          {/* Main Content Area */}
                <div 
                  className={cn(
                    "flex-1 flex flex-col min-w-0 min-h-screen transition-all duration-500",
                    collapsed ? "lg:pl-20" : "lg:pl-52"
                  )}
                >
          {/* Mobile Header */}
          <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md flex items-center justify-between px-4 lg:hidden sticky top-0 z-50">
            <button 
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 bg-slate-100 dark:bg-slate-900 rounded-lg text-slate-600 dark:text-slate-400 active:scale-90 transition-transform"
            >
              <Menu size={18} />
            </button>
            <Link href="/dashboard" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-sky-600 rounded-lg flex items-center justify-center text-slate-950 shadow-lg shadow-sky-600/20">
                <Zap size={16} fill="currentColor" />
              </div>
              <span className="font-bold tracking-tight text-base">SmartDevis</span>
            </Link>
            <button 
              onClick={() => setUserDrawerOpen(true)}
              className="w-8 h-8 rounded-lg bg-slate-900 dark:bg-white flex items-center justify-center text-white dark:text-slate-900 font-bold text-xs"
            >
              {user?.email?.[0].toUpperCase() || 'U'}
            </button>
          </header>

          <main className="flex-1 p-6 lg:p-8 xl:p-12">
            <div className="max-w-6xl mx-auto">
              {children}
            </div>
          </main>

        <footer className="py-8 px-6 lg:px-12 border-t border-slate-100 dark:border-slate-900 text-center">
          <p className="text-[10px] font-bold  tracking-[0.2em] text-slate-200">
            SmartDevis &copy; {new Date().getFullYear()} &bull; Excellence Digitale en Afrique
          </p>
        </footer>
      </div>

      {/* User Slide Bar / Profile Drawer */}
      <div 
        className={cn(
          "fixed inset-y-0 right-0 z-[100] w-full max-w-md bg-white dark:bg-slate-900 shadow-[-20px_0_60px_-15px_rgba(0,0,0,0.15)] transition-all duration-700 ease-in-out transform border-l border-slate-200 dark:border-slate-800 flex flex-col",
          userDrawerOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-sky-50 dark:bg-sky-500/10 rounded-2xl flex items-center justify-center text-sky-600">
              <Building size={24} />
            </div>
            <div>
              <h3 className="text-2xl font-bold tracking-tight">Mon Entreprise</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Identité & Paramètres</p>
            </div>
          </div>
          <button 
            onClick={() => setUserDrawerOpen(false)}
            className="p-3 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl transition-all hover:rotate-90"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-8 space-y-12 custom-scrollbar">
          {/* Premium Logo View */}
          <div className="relative group p-1">
            <div className="absolute -inset-1 bg-gradient-to-r from-sky-600 via-indigo-600 to-sky-600 rounded-[3rem] blur opacity-25 group-hover:opacity-60 transition duration-1000 group-hover:duration-200 animate-gradient-x"></div>
            <div className="relative flex flex-col items-center text-center space-y-6 bg-white dark:bg-slate-900 p-10 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
              <div className="relative">
                <div className="w-32 h-32 rounded-[2.5rem] bg-slate-900 dark:bg-white flex items-center justify-center text-white dark:text-slate-900 text-5xl font-bold shadow-2xl overflow-hidden">
                  {profile?.logo_url ? (
                    <img src={profile.logo_url} alt="Logo" className="w-full h-full object-cover" />
                  ) : (
                    user?.email?.[0].toUpperCase()
                  )}
                </div>
                <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-sky-600 border-4 border-white dark:border-slate-900 rounded-2xl flex items-center justify-center text-white shadow-xl rotate-12 group-hover:rotate-0 transition-transform">
                  <ShieldCheck size={18} />
                </div>
              </div>
              <div>
                <h4 className="text-xl font-bold tracking-tight">{profile?.company_name || 'Utilisateur SmartDevis'}</h4>
                <p className="text-sm font-medium text-slate-500 mt-1">{user?.email}</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[10px] font-bold uppercase tracking-widest shadow-lg">
                  Plan : {profile?.subscription_status === 'pro' ? 'Premium' : 'Gratuit'}
                </div>
                {profile?.subscription_status !== 'pro' && (
                  <Link href="/dashboard/payments" className="text-sky-600 text-[10px] font-bold uppercase tracking-widest hover:underline">Passer Pro</Link>
                )}
              </div>
            </div>
          </div>

          {/* Business Info Cards */}
          <div className="space-y-6">
            <div className="flex items-center justify-between px-2">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Informations Légales</p>
              <Link href="/dashboard/settings" onClick={() => setUserDrawerOpen(false)} className="text-[10px] font-bold uppercase tracking-widest text-sky-600 hover:underline">Mettre à jour</Link>
            </div>
            
            <div className="grid grid-cols-1 gap-4">
              <InfoCard icon={<Smartphone size={18} />} label="Contact" value={profile?.phone || 'Non renseigné'} />
              <InfoCard icon={<Building size={18} />} label="Adresse" value={profile?.address || 'Non renseigné'} />
              <InfoCard icon={<PaymentIcon size={18} />} label="Devise de Facturation" value={profile?.currency || 'XOF'} />
              <InfoCard icon={<Briefcase size={18} />} label="N° IFU / RCCM" value={profile?.tax_id || 'Non renseigné'} />
            </div>
          </div>

          {/* Quick Shortcuts */}
          <div className="space-y-6">
             <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-2">Accès Rapide</p>
             <div className="grid grid-cols-2 gap-4">
                <ShortcutLink 
                  href="/dashboard/settings" 
                  icon={<Settings size={20} />} 
                  label="Réglages" 
                  onClick={() => setUserDrawerOpen(false)}
                />
                <ShortcutLink 
                  href="/dashboard/payments" 
                  icon={<CreditCard size={20} />} 
                  label="Facturation" 
                  onClick={() => setUserDrawerOpen(false)}
                />
                <ShortcutLink 
                  href="/dashboard/analytics" 
                  icon={<BarChart3 size={20} />} 
                  label="Analyses" 
                  onClick={() => setUserDrawerOpen(false)}
                />
                <ShortcutButton 
                  icon={<HelpCircle size={20} />} 
                  label="Aide" 
                />
             </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="p-8 border-t border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80 backdrop-blur-md space-y-6">
          <button 
            onClick={handleSignOut}
            className="w-full py-5 bg-slate-950 dark:bg-white text-white dark:text-slate-950 font-bold rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 shadow-2xl shadow-slate-950/20 dark:shadow-white/10"
          >
            <LogOut size={20} />
            Déconnexion Sécurisée
          </button>
          
          <div className="flex items-center justify-center gap-6 text-[9px] font-bold uppercase tracking-[0.2em] text-slate-400">
            <span className="flex items-center gap-1.5"><ShieldCheck size={10} className="text-emerald-500" /> Données Chiffrées</span>
            <span>v1.2.0</span>
          </div>
        </div>
      </div>

      {/* Slide Bar Backdrop */}
      {userDrawerOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-[90] transition-opacity duration-500 animate-in fade-in"
          onClick={() => setUserDrawerOpen(false)}
        />
      )}
    </div>
  )
}

function InfoCard({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="flex items-center gap-5 p-5 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800/60 hover:border-sky-500/30 transition-all">
      <div className="w-12 h-12 rounded-xl bg-white dark:bg-slate-800 flex items-center justify-center text-slate-400 shadow-sm border border-slate-100 dark:border-slate-700">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</p>
        <p className="font-bold text-sm truncate dark:text-slate-200">{value}</p>
      </div>
    </div>
  )
}

function ShortcutLink({ href, icon, label, onClick }: { href: string, icon: React.ReactNode, label: string, onClick: () => void }) {
  return (
    <Link 
      href={href} 
      onClick={onClick}
      className="flex flex-col gap-4 p-6 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-3xl hover:border-sky-600 dark:hover:border-sky-500 hover:shadow-xl hover:shadow-sky-600/5 transition-all group"
    >
      <div className="text-slate-400 group-hover:text-sky-600 dark:group-hover:text-sky-500 transition-colors">
        {icon}
      </div>
      <span className="font-bold text-xs tracking-tight">{label}</span>
    </Link>
  )
}

function ShortcutButton({ icon, label }: { icon: React.ReactNode, label: string }) {
  return (
    <button className="flex flex-col gap-4 p-6 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-3xl hover:border-sky-600 dark:hover:border-sky-500 hover:shadow-xl hover:shadow-sky-600/5 transition-all group text-left">
      <div className="text-slate-400 group-hover:text-sky-600 dark:group-hover:text-sky-500 transition-colors">
        {icon}
      </div>
      <span className="font-bold text-xs tracking-tight">{label}</span>
    </button>
  )
}
