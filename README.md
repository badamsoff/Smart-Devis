# SmartDevis - Solution de Facturation Intelligente & CRM Pro

SmartDevis est une plateforme SaaS moderne conçue pour les freelances, entrepreneurs et PME d'Afrique. Elle allie l'intelligence artificielle à des outils de gestion rigoureux pour transformer la prospection commerciale en succès opérationnel.

## 🚀 Fonctionnalités Avancées (Modules Experts)

### 🤖 Intelligence Artificielle
- **Génération de Devis en 60s** : Descriptions techniques et chiffrages précis basés sur vos instructions.
- **Multi-devises Dynamique** : Conversion automatique des montants (FCFA, EUR, USD) avec taux actualisés.

### 📊 Business Intelligence & Analytics
- **Tunnel de Vente (Funnel)** : Suivez votre taux de closing et la santé de votre pipeline.
- **KPIs Financiers** : Chiffre d'affaires encaissé, reste à recouvrer et prévisions de trésorerie.
- **Reporting Pro** : Visualisez vos performances par client, par mois ou par catégorie.

### 🔐 Sécurité & Gouvernance
- **Journal d'Audit (Activity Log)** : Traçabilité complète des actions (qui a créé, modifié ou supprimé quoi).
- **Gestion d'Équipe** : Rôles granulaires (Admin vs Collaborateur) et espaces de travail partagés.
- **Backups & Souveraineté** : Exportation intégrale de vos données (RGPD) au format JSON en un clic.

### 💼 Opérations Comptables
- **Gestion des Acomptes** : Génération automatique de factures d'acompte (ex: 30%) depuis un devis gagné.
- **Exports Comptables** : Génération de fichiers CSV/Excel formatés pour simplifier votre comptabilité.
- **Tracking Client** : Notifications en temps réel dès qu'un client consulte ou télécharge un document.

## 🛠️ Stack Technique

- **Framework** : [Next.js 14](https://nextjs.org/) (App Router, Server Actions)
- **Base de Données** : [Supabase](https://supabase.com/) (PostgreSQL + RLS)
- **Paiements** : [Stripe](https://stripe.com/) (Abonnements & Webhooks)
- **Styling** : [Tailwind CSS](https://tailwindcss.com/) (Mode Sombre, Design System Mint)
- **IA** : Google Gemini 1.5 Pro
- **Emails** : [Resend](https://resend.com/)

## 📦 Déploiement & Installation

1. **Prérequis**
   - Node.js 18+
   - Un projet Supabase
   - Un compte Stripe (test)

2. **Installation**
   ```bash
   npm install
   ```

3. **Variables d'Environnement** (.env.local)
   ```env
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   SUPABASE_SERVICE_ROLE_KEY=...
   STRIPE_SECRET_KEY=...
   GEMINI_API_KEY=...
   RESEND_API_KEY=...
   ```

4. **Lancement**
   ```bash
   npm run dev
   ```

## 📜 Licence

Distribué sous la licence MIT.

---
Développé par **Mohamadou B. (Badams)** - [Mainto Studio](https://badams.mainto-studio.com)
