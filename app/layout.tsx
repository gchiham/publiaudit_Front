import type { Metadata } from 'next'
import { ClerkProvider } from '@clerk/nextjs'
import { esES } from '@clerk/localizations'
import { Inter, Montserrat, Hanken_Grotesk, IBM_Plex_Mono } from 'next/font/google'
import { Toaster } from 'sonner'
import './globals.css'

/*
  next/font/google — descarga las fuentes en BUILD TIME y las sirve
  desde el propio servidor Next.js (sin requests a Google en runtime).

  Inter (--nf-base): fuente global, misma que producción — mantiene
  el render de la landing idéntico a publiaudit.com.

  Hanken Grotesk (--nf-sans): fuente del DS, usada en el dashboard.
  Montserrat (--nf-display): headings del DS.
  IBM Plex Mono (--nf-mono): código del DS.
*/
const fontBase = Inter({
  subsets: ['latin'],
  variable: '--nf-base',
  display: 'swap',
})

const fontDisplay = Montserrat({
  subsets: ['latin'],
  weight: ['700', '800', '900'],
  variable: '--nf-display',
  display: 'swap',
})

const fontSans = Hanken_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--nf-sans',
  display: 'swap',
})

const fontMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--nf-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'PubliAudit — Monitoreo de Medios',
    template: '%s | PubliAudit',
  },
  description: 'Capturamos radio y televisión 24/7, detectamos anuncios con IA y entregamos evidencia verificable.',
  icons: {
    icon: '/icon.svg',
    shortcut: '/icon.svg',
    apple: '/icon.svg',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="es"
      data-theme="dark"
      className={`${fontBase.variable} ${fontDisplay.variable} ${fontSans.variable} ${fontMono.variable}`}
    >
      <head>
        {/* Anti-FOUC: aplica el tema guardado ANTES de que React hidrate */}
        <script dangerouslySetInnerHTML={{ __html: `
          try {
            var t = localStorage.getItem('pa-theme') || 'dark';
            document.documentElement.setAttribute('data-theme', t);
          } catch(e) {}
        ` }} />
      </head>
      <body>
        <ClerkProvider localization={esES}>
          {children}
          <Toaster
            theme="dark"
            position="bottom-right"
            toastOptions={{
              style: {
                fontFamily: 'var(--font-sans)',
                background: 'var(--surface-2)',
                border: '1px solid var(--border-default)',
                color: 'var(--text-primary)',
              },
            }}
          />
        </ClerkProvider>
      </body>
    </html>
  )
}
