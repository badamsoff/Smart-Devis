import { LandingHeader } from '@/components/LandingHeader'
import { LandingFooter } from '@/components/LandingFooter'

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <LandingHeader />

      <main className="max-w-4xl mx-auto px-6 py-40">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-8">Politique de Confidentialité</h1>
        <div className="prose dark:prose-invert max-w-none space-y-8 font-medium text-slate-600 dark:text-slate-400">
          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">1. Données collectées</h2>
            <p>
              SmartDevis collecte les données nécessaires au bon fonctionnement du service : email, nom de l'entreprise, coordonnées professionnelles et données relatives aux devis et factures.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">2. Finalité du traitement</h2>
            <p>
              Les données sont utilisées uniquement pour fournir le service SmartDevis, gérer la facturation, assurer le support client et améliorer nos services.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">3. Protection des données</h2>
            <p>
              Nous mettons en œuvre toutes les mesures de sécurité nécessaires pour protéger vos données contre tout accès, modification, divulgation ou destruction non autorisés. Vos données sont chiffrées en transit et au repos.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">4. Partage des données</h2>
            <p>
              SmartDevis ne vend ni ne loue vos données personnelles à des tiers. Les données ne sont partagées qu'avec les prestataires nécessaires au fonctionnement du service (hébergement, paiement, envoi d'emails).
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">5. Vos droits</h2>
            <p>
              Conformément à la réglementation sur la protection des données personnelles, vous disposez d'un droit d'accès, de rectification et de suppression des données vous concernant.
            </p>
          </section>
        </div>
      </main>

      <LandingFooter />
    </div>
  )
}
