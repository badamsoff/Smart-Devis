# SmartDevis - Solution de Facturation Intelligente

SmartDevis est une application web moderne et intuitive conçue pour simplifier la gestion de vos devis et factures. Grâce à l'intégration de l'intelligence artificielle, transformez vos idées en documents professionnels en quelques secondes.

## 🚀 Fonctionnalités Clés

- **Éditeur de Documents Pro** : Créez des factures et devis avec une mise en page soignée et des options de personnalisation avancées.
- **Génération par IA** : Utilisez notre assistant IA pour générer automatiquement le contenu de vos devis à partir de simples descriptions.
- **Gestion Clientèle** : Suivez vos clients, leurs coordonnées et l'historique de leurs documents de manière centralisée.
- **Tableau de Bord Dynamique** : Visualisez vos revenus, vos factures en attente et vos performances commerciales en un coup d'œil.
- **Export PDF** : Téléchargez vos documents au format PDF haute résolution pour un envoi immédiat à vos clients.

## 🛠️ Stack Technique

- **Framework** : [Next.js](https://nextjs.org/) (App Router)
- **Base de Données & Auth** : [Supabase](https://supabase.com/)
- **Paiements** : [Stripe](https://stripe.com/)
- **Styling** : [Tailwind CSS](https://tailwindcss.com/)
- **Intelligence Artificielle** : Intégration Gemini AI pour la génération de devis
- **Emails** : [Resend](https://resend.com/)

## 📦 Installation et Configuration

1. **Cloner le projet**
   ```bash
   git clone <votre-url-github>
   cd smartdevis
   ```

2. **Installer les dépendances**
   ```bash
   npm install
   ```

3. **Variables d'Environnement**
   Créez un fichier `.env.local` à la racine et renseignez vos clés :
   ```env
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   STRIPE_SECRET_KEY=...
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=...
   GEMINI_API_KEY=...
   RESEND_API_KEY=...
   ```

4. **Lancer le serveur de développement**
   ```bash
   npm run dev
   ```

Accédez à l'application via `http://localhost:3000`.

## 📜 Licence

Distribué sous la licence MIT. Voir `LICENSE` pour plus d'informations.

---
Développé avec passion pour simplifier le quotidien des entrepreneurs.
