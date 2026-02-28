import type { Metadata } from 'next'
import { Inter, Outfit } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@/components/ThemeProvider'
import { ToastProvider } from '@/components/ui/Toast'

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
})

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
})

export const metadata: Metadata = {
  title: 'SmartDevis - L\'IA au service des indépendants africains',
  description: 'Générez des propositions techniques et financières irréprochables en 60 secondes. L\'IA qui transforme vos idées en devis pro pour signer plus de contrats.',
  keywords: ['devis', 'facture', 'IA', 'freelance', 'Afrique', 'PME', 'proposition technique', 'gestion commerciale'],
  authors: [{ name: 'SmartDevis' }],
  openGraph: {
    title: 'SmartDevis - Générateur de devis intelligent',
    description: 'L\'assistant intelligent qui aide les freelances et PME d\'Afrique à professionnaliser leur gestion commerciale.',
    url: 'https://smartdvis.vercel.app',
    siteName: 'SmartDevis',
    locale: 'fr_FR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SmartDevis - Devis IA en 60 secondes',
    description: 'Transformez vos idées en devis professionnels instantanément.',
  },
  robots: {
    index: true,
    follow: true,
  },
    manifest: '/manifest.webmanifest',
    themeColor: '#99FFCC',
    viewport: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0',

}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className={`${inter.variable} ${outfit.variable} font-sans min-h-screen transition-colors`}>
        <ThemeProvider>
          <ToastProvider>
            {children}
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
