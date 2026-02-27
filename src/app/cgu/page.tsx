import { LandingHeader } from '@/components/LandingHeader'
import { LandingFooter } from '@/components/LandingFooter'

export default function CGUPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <LandingHeader />

      <main className="max-w-4xl mx-auto px-6 py-40">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-8">Conditions Générales d'Utilisation</h1>
        <div className="prose dark:prose-invert max-w-none space-y-8 font-medium text-slate-600 dark:text-slate-400">
          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">1. Objet</h2>
            <p>
              Les présentes Conditions Générales d'Utilisation (CGU) ont pour objet de définir les modalités de mise à disposition des services du site SmartDevis et les conditions d'utilisation du service par l'Utilisateur.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">2. Accès au service</h2>
            <p>
              Le service est accessible gratuitement à tout Utilisateur disposant d'un accès à internet. Tous les coûts afférents à l'accès au service, que ce soient les frais matériels, logiciels ou d'accès à internet sont exclusivement à la charge de l'Utilisateur.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">3. Responsabilité de l'Utilisateur</h2>
            <p>
              L'Utilisateur est responsable du maintien de la confidentialité de son compte et de son mot de passe. Il s'engage à fournir des informations exactes lors de son inscription.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">4. Propriété intellectuelle</h2>
            <p>
              La structure générale du site SmartDevis, ainsi que les textes, graphiques, images, sons et vidéos la composant, sont la propriété de l'éditeur ou de ses partenaires.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">5. Modification des CGU</h2>
            <p>
              SmartDevis se réserve le droit de modifier, à tout moment et sans préavis, les présentes CGU afin de les adapter aux évolutions du site et/ou de son exploitation.
            </p>
          </section>
        </div>
      </main>

      <LandingFooter />
    </div>
  )
}
