import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/Navbar'
import { LanguageProvider } from '@/lib/i18n'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: { default: 'Lampung Edu Gisaster', template: '%s | Lampung Edu Gisaster' },
  description: 'Platform GIS Edukasi Kebencanaan Lampung / Lampung Disaster Education GIS Platform',
  applicationName: 'Lampung Edu Gisaster',
  keywords: ['Web-GIS', 'mitigasi bencana', 'literasi bencana', 'geografi', 'Kurikulum Merdeka', 'Fase F', 'Capaian Pembelajaran', 'Tujuan Pembelajaran', 'Bandar Lampung'],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <LanguageProvider>
          <Navbar />
          <div className="site-page-content">
            {children}
          </div>
        </LanguageProvider>
      </body>
    </html>
  )
}