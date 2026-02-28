'use client'

import Link from 'next/link'
import { 
  CheckCircle, 
  ArrowRight, 
  Zap, 
  Globe, 
  Shield, 
  BarChart3, 
  Users, 
  Star,
  Quote,
  Sparkles,
  Rocket
} from 'lucide-react'
import { LandingHeader } from '@/components/LandingHeader'
import { LandingFooter } from '@/components/LandingFooter'
import { motion } from 'framer-motion'

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors selection:bg-sky-100 dark:selection:bg-sky-900/30 overflow-x-hidden">
      {/* Background Pattern */}
      <div className="fixed inset-0 pointer-events-none -z-10 opacity-[0.4] dark:opacity-[0.2]">
        <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px]"></div>
      </div>

      {/* Navigation */}
      <LandingHeader />

      {/* Hero Section */}
      <section className="relative pt-40 pb-20 md:pt-60 md:pb-40">
        {/* Glow Effects */}
        <div className="absolute top-1/4 -left-20 w-[500px] h-[500px] bg-sky-600/20 rounded-full blur-[120px] pointer-events-none -z-10 animate-pulse" />
        <div className="absolute top-1/2 -right-20 w-[400px] h-[400px] bg-purple-600/10 rounded-full blur-[100px] pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-6 text-center">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sky-600/10 border border-sky-600/20 text-sky-600 dark:text-sky-400 text-[11px] md:text-xs font-bold mb-10 uppercase tracking-[0.2em]"
            >
              <Sparkles size={14} className="animate-pulse" />
              L'IA au service des indépendants africains
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight mb-10 leading-tight text-slate-950 dark:text-white"
            >
              Vendez votre <br />
              <span className="text-sky-600 relative inline-block">
                expertise.
                <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 100 10" preserveAspectRatio="none">
                  <path d="M0,5 Q25,0 50,5 T100,5" fill="none" stroke="currentColor" strokeWidth="2" className="text-sky-600/30" />
                </svg>
              </span>
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-xl md:text-2xl text-slate-600 dark:text-slate-400 max-w-4xl mx-auto mb-16 leading-relaxed font-medium tracking-tight"
            >
              Générez des propositions techniques et financières irréprochables en <span className="text-slate-950 dark:text-white font-semibold italic">60 secondes</span>. 
              L'IA qui transforme vos idées en devis pro pour signer plus de contrats.
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="flex flex-col sm:flex-row justify-center items-center gap-6"
            >
              <Link 
                href="/auth/register" 
                className="group w-full sm:w-auto px-10 py-5 bg-sky-600 text-slate-950 text-lg font-bold rounded-2xl hover:bg-sky-500 transition-all shadow-xl shadow-sky-600/30 flex items-center justify-center gap-4 active:scale-95"
              >
                Créer mon premier devis
                <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
              </Link>
              <Link 
                href="/auth/login" 
                className="w-full sm:w-auto px-10 py-5 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 text-slate-950 dark:text-white text-lg font-bold rounded-2xl hover:border-sky-600/50 transition-all flex items-center justify-center gap-4 shadow-lg shadow-slate-200/10 dark:shadow-none"
              >
                Demo en direct
              </Link>
            </motion.div>

          {/* User Count */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mt-20 flex flex-col items-center gap-6"
          >
            <div className="flex -space-x-4">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="w-12 h-12 rounded-2xl border-4 border-white dark:border-slate-950 bg-slate-100 dark:bg-slate-800 overflow-hidden shadow-xl">
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=user${i*20}`} alt="User" className="w-full h-full object-cover" />
                </div>
              ))}
                <div className="w-12 h-12 rounded-2xl border-4 border-white dark:border-slate-950 bg-sky-600 flex items-center justify-center shadow-xl text-slate-950 text-xs font-bold">
                +1k
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex gap-1 text-amber-500">
                <Star size={16} fill="currentColor" />
                <Star size={16} fill="currentColor" />
                <Star size={16} fill="currentColor" />
                <Star size={16} fill="currentColor" />
                <Star size={16} fill="currentColor" />
              </div>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Adopté par +1,200 freelances & PME</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Interface Preview (App Screenshot Mockup) */}
      <section className="relative px-6 pb-40">
        <motion.div 
          initial={{ opacity: 0, y: 100 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className="max-w-6xl mx-auto"
        >
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-sky-600 to-purple-600 rounded-[3rem] blur opacity-25 group-hover:opacity-40 transition duration-1000"></div>
            <div className="relative bg-slate-100 dark:bg-slate-900 p-3 md:p-6 rounded-[3rem] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
              <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xl flex flex-col aspect-[16/10]">
                {/* Mockup Toolbar */}
                <div className="h-16 border-b border-slate-100 dark:border-slate-900 flex items-center px-8 gap-6">
                  <div className="flex gap-2">
                    <div className="w-3.5 h-3.5 rounded-full bg-red-400" />
                    <div className="w-3.5 h-3.5 rounded-full bg-amber-400" />
                    <div className="w-3.5 h-3.5 rounded-full bg-emerald-400" />
                  </div>
                  <div className="flex-1 max-w-lg h-9 bg-slate-100 dark:bg-slate-900 rounded-xl mx-auto flex items-center px-4">
                    <div className="w-4 h-4 rounded bg-slate-300 dark:bg-slate-800 mr-3" />
                    <div className="w-32 h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full" />
                  </div>
                </div>
                {/* Mockup Content */}
                <div className="flex-1 p-10 grid grid-cols-12 gap-10">
                  <div className="col-span-3 space-y-8">
                    <div className="h-12 bg-sky-600/10 rounded-2xl border border-sky-600/20" />
                    {[1, 2, 3, 4, 5].map(i => <div key={i} className="h-10 bg-slate-50 dark:bg-slate-900 rounded-xl" />)}
                  </div>
                  <div className="col-span-9 space-y-10">
                    <div className="flex justify-between items-start">
                      <div className="space-y-3">
                        <div className="h-8 w-48 bg-slate-100 dark:bg-slate-900 rounded-lg" />
                        <div className="h-4 w-32 bg-slate-50 dark:bg-slate-900 rounded-lg" />
                      </div>
                      <div className="h-16 w-16 bg-sky-600 rounded-2xl" />
                    </div>
                    <div className="grid grid-cols-3 gap-8">
                      <div className="h-40 bg-slate-50 dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 p-6">
                        <div className="h-4 w-12 bg-sky-600/20 rounded-lg mb-4" />
                        <div className="h-8 w-24 bg-slate-200 dark:bg-slate-800 rounded-lg" />
                      </div>
                      <div className="h-40 bg-slate-50 dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 p-6">
                        <div className="h-4 w-12 bg-purple-600/20 rounded-lg mb-4" />
                        <div className="h-8 w-24 bg-slate-200 dark:bg-slate-800 rounded-lg" />
                      </div>
                      <div className="h-40 bg-slate-50 dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 p-6">
                        <div className="h-4 w-12 bg-emerald-600/20 rounded-lg mb-4" />
                        <div className="h-8 w-24 bg-slate-200 dark:bg-slate-800 rounded-lg" />
                      </div>
                    </div>
                    <div className="h-64 bg-slate-50 dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
        </section>
  
        {/* How It Works */}
        <section className="py-40 relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-28">
              <h2 className="text-4xl md:text-7xl font-bold tracking-tight mb-8">
                Un flux de travail <span className="text-sky-600 italic">sans friction</span>.
              </h2>
              <p className="text-xl md:text-2xl text-slate-500 max-w-2xl mx-auto font-medium">
                De la première prise de contact à l'encaissement final, nous gérons tout pour vous.
              </p>
            </div>
  
            <div className="grid grid-cols-1 md:grid-cols-4 gap-12 relative">
              {/* Connector Line */}
              <div className="hidden md:block absolute top-24 left-0 w-full h-1 bg-gradient-to-r from-transparent via-slate-200 dark:via-slate-800 to-transparent -z-10" />
              
              <Step 
                number="01" 
                title="Saisissez le projet" 
                description="Décrivez brièvement les besoins de votre client en quelques phrases simples."
              />
              <Step 
                number="02" 
                title="Générez par IA" 
                description="L'IA structure la proposition technique, le planning et le chiffrage détaillé."
              />
              <Step 
                number="03" 
                title="Envoyez & Traquez" 
                description="Envoyez le lien sécurisé et recevez une alerte dès que le client l'ouvre."
              />
              <Step 
                number="04" 
                title="Facturez & Encaissez" 
                description="Transformez le devis accepté en facture et gérez vos acomptes automatiquement."
              />
            </div>
          </div>
        </section>
  
        {/* Features Grid */}

      <section id="features" className="py-40 bg-slate-50 dark:bg-slate-900/30 relative">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-28"
          >
            <h2 className="text-4xl md:text-7xl font-bold tracking-tight mb-8">
              Conçu pour <span className="text-sky-600 italic">l'excellence</span>.
            </h2>
            <p className="text-xl md:text-2xl text-slate-500 max-w-2xl mx-auto font-medium">
              Tout ce dont vous avez besoin pour professionnaliser vos échanges et signer vos contrats en un éclair.
            </p>
          </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <FeatureCard 
                icon={<Zap size={32} />} 
                title="Vitesse de l'IA" 
                description="Saisissez les grandes lignes de votre projet, l'IA génère les descriptions techniques et le chiffrage en 60s."
                color="sky"
              />
              <FeatureCard 
                icon={<Globe size={32} />} 
                title="Standard Africain" 
                description="Clauses Mobile Money, frais de transfert et contextes locaux intégrés nativement dans chaque document."
                color="emerald"
              />
              <FeatureCard 
                icon={<Shield size={32} />} 
                title="Sécurité & Audit" 
                description="Journal d'activité complet et traçabilité pour savoir exactement qui a fait quoi dans votre équipe."
                color="amber"
              />
              <FeatureCard 
                icon={<BarChart3 size={32} />} 
                title="Analytics Experts" 
                description="Visualisez votre CA réel, vos prévisions et votre tunnel de vente avec une précision chirurgicale."
                color="purple"
              />
              <FeatureCard 
                icon={<Users size={32} />} 
                title="Gestion d'Équipe" 
                description="Invitez vos collaborateurs et gérez les permissions d'accès de manière centralisée et sécurisée."
                color="rose"
              />
              <FeatureCard 
                icon={<CheckCircle size={32} />} 
                title="Exports Comptables" 
                description="Générez vos fichiers CSV/Excel formatés pour votre comptable en un seul clic depuis votre interface."
                color="sky"
              />
            </div>

        </div>
      </section>

      {/* Testimonials */}
      <section className="py-40">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row gap-20 items-center">
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-600/10 text-emerald-600 text-[10px] font-bold uppercase tracking-widest mb-6">
                Témoignages
              </div>
              <h2 className="text-5xl md:text-7xl font-bold tracking-tight mb-10 leading-[0.9]">
                Ils ont <span className="text-emerald-600 italic">changé</span> leur business.
              </h2>
              <p className="text-xl text-slate-500 font-medium leading-relaxed">
                Rejoignez des centaines de freelances et d'entreprises qui ont automatisé leur facturation pour se concentrer sur ce qu'ils aiment.
              </p>
            </div>
            <div className="flex-1 grid grid-cols-1 gap-6">
              <TestimonialCard 
                name="Amadou Diop"
                role="Architecte Réseaux"
                text="Avant SmartDevis, je passais 3 heures sur chaque proposition technique. Maintenant, c'est fait en 10 minutes avec une précision chirurgicale."
                avatar="https://api.dicebear.com/7.x/avataaars/svg?seed=Amadou"
              />
              <TestimonialCard 
                name="Sarah Koné"
                role="Consultante Marketing"
                text="Le fait d'avoir les clauses Mobile Money intégrées a radicalement changé ma relation client. Plus de surprises sur les frais de retrait !"
                avatar="https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-40 bg-slate-950 text-white relative overflow-hidden">
        {/* Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-sky-600/10 rounded-full blur-[150px] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-24">
            <h2 className="text-5xl md:text-8xl font-bold tracking-tight mb-8 leading-tight">
              Simple. <span className="text-sky-500">Puissant.</span> <br /> Abordable.
            </h2>
            <p className="text-xl text-slate-400 font-medium">Choisissez le plan qui correspond à votre croissance.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-5xl mx-auto">
            {/* Free Plan */}
            <div className="p-12 rounded-[3rem] border border-slate-800 bg-slate-900/50 backdrop-blur-sm transition-all hover:bg-slate-900 flex flex-col">
              <div className="mb-10">
                <h3 className="text-2xl font-bold mb-2">Freelance Starter</h3>
                <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Gratuit à vie</p>
              </div>
              <div className="mb-12">
                <div className="flex items-baseline gap-1">
                  <span className="text-6xl font-bold">0 FCFA</span>
                  <span className="text-slate-500">/mois</span>
                </div>
              </div>
              <ul className="space-y-6 mb-12 flex-1">
                <PricingFeature text="Jusqu'à 3 devis par mois" />
                <PricingFeature text="Gestion de 10 clients" />
                <PricingFeature text="Exports PDF standards" />
                <PricingFeature text="IA basique" />
              </ul>
              <Link 
                href="/auth/register" 
                className="w-full py-5 rounded-2xl bg-white text-slate-950 text-center font-bold text-lg hover:bg-slate-200 transition-all active:scale-95"
              >
                Démarrer gratuitement
              </Link>
            </div>

            {/* Pro Plan */}
            <div className="p-12 rounded-[3rem] border-2 border-sky-600 bg-sky-600/5 backdrop-blur-sm relative flex flex-col group">
              <div className="absolute -top-5 left-1/2 -translate-x-1/2 px-6 py-2 bg-sky-600 rounded-full text-xs font-bold uppercase tracking-widest shadow-xl">
                Recommandé
              </div>
              <div className="mb-10">
                <h3 className="text-2xl font-bold mb-2">Smart Pro</h3>
                <p className="text-sky-400 font-bold uppercase tracking-widest text-xs">Pour les vrais pros</p>
              </div>
                <div className="mb-12">
                  <div className="flex items-baseline gap-1">
                    <span className="text-6xl font-bold">5 000 FCFA</span>
                    <span className="text-slate-500">/mois</span>
                  </div>
                </div>
                <ul className="space-y-6 mb-12 flex-1">
                  <PricingFeature text="Devis & Factures illimités" />
                  <PricingFeature text="IA Premium (Gemini 1.5 Pro)" />
                  <PricingFeature text="Analytics & Pipeline Experts" />
                  <PricingFeature text="Journal d'Audit & Sécurité" />
                  <PricingFeature text="Exports Comptables (CSV/Excel)" />
                  <PricingFeature text="Gestion d'Acomptes Automatisée" />
                </ul>

              <Link 
                href="/auth/register" 
                className="w-full py-5 rounded-2xl bg-sky-600 text-slate-950 text-center font-bold text-lg hover:bg-sky-500 transition-all active:scale-95 shadow-xl shadow-sky-600/40"
              >
                Passer au niveau supérieur
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-40">
        <div className="max-w-7xl mx-auto px-6">
          <div className="bg-sky-600 rounded-[4rem] p-12 md:p-24 text-center text-slate-950 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-20 opacity-10 rotate-12 text-slate-950">
              <Rocket size={400} />
            </div>
            <h2 className="text-5xl md:text-8xl font-bold tracking-tight mb-10 leading-tight relative z-10 text-slate-950">
              Prêt à signer <br /> votre prochain contrat ?
            </h2>
            <p className="text-xl md:text-2xl text-slate-800 mb-12 font-medium relative z-10">
              Inscrivez-vous aujourd'hui et générez votre premier devis pro en moins de 2 minutes.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-6 relative z-10">
              <Link 
                href="/auth/register" 
                className="px-12 py-6 bg-white text-slate-950 text-xl font-bold rounded-3xl hover:bg-slate-100 transition-all active:scale-95 shadow-2xl"
              >
                Essayer gratuitement
              </Link>
              <Link 
                href="#" 
                className="px-12 py-6 bg-sky-700 text-slate-950 text-xl font-bold rounded-3xl hover:bg-sky-800 transition-all flex items-center justify-center gap-3"
              >
                Nous contacter
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <LandingFooter />
    </div>
  )
}

function Step({ number, title, description }: { number: string, title: string, description: string }) {
  return (
    <div className="flex flex-col items-center text-center group">
      <div className="w-20 h-20 rounded-[2rem] bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 flex items-center justify-center text-3xl font-black text-sky-600 mb-10 group-hover:bg-sky-600 group-hover:text-slate-950 group-hover:border-sky-600 transition-all shadow-xl group-hover:shadow-sky-600/20 relative z-10">
        {number}
      </div>
      <h3 className="text-xl font-bold mb-4 tracking-tight">{title}</h3>
      <p className="text-slate-500 font-medium leading-relaxed">{description}</p>
    </div>
  )
}

function FeatureCard({ icon, title, description, color }: { icon: any, title: string, description: string, color: string }) {
  const colors: Record<string, string> = {
    sky: 'text-sky-600 bg-sky-600/10 border-sky-600/20',
    emerald: 'text-emerald-600 bg-emerald-600/10 border-emerald-600/20',
    amber: 'text-amber-600 bg-amber-600/10 border-amber-600/20',
    purple: 'text-purple-600 bg-purple-600/10 border-purple-600/20',
    rose: 'text-rose-600 bg-rose-600/10 border-rose-600/20',
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="p-12 rounded-[3rem] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 transition-all hover:border-sky-600/50 hover:shadow-2xl hover:shadow-sky-600/5 group"
    >
      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-10 transition-transform group-hover:scale-110 group-hover:rotate-3 ${colors[color] || colors.sky}`}>
        {icon}
      </div>
      <h3 className="text-2xl font-bold mb-6 tracking-tight">{title}</h3>
      <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-medium text-lg">{description}</p>
    </motion.div>
  )
}

function TestimonialCard({ name, role, text, avatar }: { name: string, role: string, text: string, avatar: string }) {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      className="p-10 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-xl shadow-slate-200/20 dark:shadow-none relative"
    >
      <Quote className="absolute top-8 right-8 text-slate-100 dark:text-slate-900" size={60} />
      <p className="text-xl text-slate-700 dark:text-slate-300 font-medium italic mb-10 relative z-10 leading-relaxed">
        "{text}"
      </p>
      <div className="flex items-center gap-4 relative z-10">
        <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-lg">
          <img src={avatar} alt={name} className="w-full h-full object-cover" />
        </div>
        <div>
          <h4 className="font-bold text-slate-950 dark:text-white">{name}</h4>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">{role}</p>
        </div>
      </div>
    </motion.div>
  )
}

function PricingFeature({ text }: { text: string }) {
  return (
    <li className="flex items-center gap-4">
      <div className="w-6 h-6 rounded-full bg-emerald-500/10 flex items-center justify-center">
        <CheckCircle size={14} className="text-emerald-500" />
      </div>
      <span className="text-slate-300 font-bold">{text}</span>
    </li>
  )
}
