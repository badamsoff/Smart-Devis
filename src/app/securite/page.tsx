import { LandingHeader } from '@/components/LandingHeader'
import { LandingFooter } from '@/components/LandingFooter'
import { Shield, Lock, Server, ShieldCheck, Database } from 'lucide-react'

export default function SecurityPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <LandingHeader />

      <main className="max-w-4xl mx-auto px-6 py-40">
        <div className="flex items-center gap-4 mb-8">
            <div className="p-4 bg-sky-600/10 text-sky-600 rounded-3xl">
                <Shield size={32} />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Sécurité des Données</h1>
        </div>
        
        <div className="prose dark:prose-invert max-w-none space-y-12 font-medium text-slate-600 dark:text-slate-400">
          <section className="space-y-6">
            <p className="text-xl leading-relaxed">
              La sécurité de vos données financières et professionnelles est notre priorité absolue. Nous utilisons des technologies de pointe pour garantir l'intégrité et la confidentialité de vos informations.
            </p>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <SecurityCard 
                icon={<Lock size={24} />}
                title="Chiffrement"
                description="Toutes les données sont chiffrées en transit via TLS 1.2+ et au repos via AES-256 sur les serveurs de notre partenaire Supabase."
            />
            <SecurityCard 
                icon={<Server size={24} />}
                title="Infrastructure"
                description="Notre infrastructure est hébergée sur des serveurs certifiés (SOC 1/2/3, ISO 27001), garantissant une disponibilité et une résilience maximales."
            />
            <SecurityCard 
                icon={<ShieldCheck size={24} />}
                title="Authentification"
                description="Nous utilisons des mécanismes d'authentification robustes. Seuls vous et les membres autorisés de votre équipe avez accès à vos données."
            />
            <SecurityCard 
                icon={<Database size={24} />}
                title="Sauvegardes"
                description="Des sauvegardes quotidiennes sont effectuées pour garantir que vos documents et données ne soient jamais perdus, même en cas d'incident technique."
            />
          </div>

          <section className="space-y-6 pt-12 border-t border-slate-100 dark:border-slate-800">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Signaler une vulnérabilité</h2>
            <p>
              Si vous pensez avoir découvert une faille de sécurité sur SmartDevis, nous vous remercions de nous en informer immédiatement afin que nous puissions prendre les mesures nécessaires.
            </p>
          </section>
        </div>
      </main>

      <LandingFooter />
    </div>
  )
}

function SecurityCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
    return (
        <div className="p-8 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-4">
            <div className="text-sky-600">
                {icon}
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">{title}</h3>
            <p className="text-sm leading-relaxed">{description}</p>
        </div>
    )
}
