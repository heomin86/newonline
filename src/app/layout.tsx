import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/hooks/useAuth'
import { Toaster } from 'react-hot-toast'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: {
    default: 'Lecture Platform - Learn from Experts',
    template: '%s | Lecture Platform'
  },
  description: 'A comprehensive platform for online lectures and learning. Connect with expert instructors and expand your knowledge.',
  keywords: ['lectures', 'online learning', 'education', 'courses', 'instructors'],
  authors: [{ name: 'Lecture Platform Team' }],
  creator: 'Lecture Platform',
  publisher: 'Lecture Platform',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://lecture-platform.com',
    siteName: 'Lecture Platform',
    title: 'Lecture Platform - Learn from Experts',
    description: 'A comprehensive platform for online lectures and learning. Connect with expert instructors and expand your knowledge.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Lecture Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Lecture Platform - Learn from Experts',
    description: 'A comprehensive platform for online lectures and learning. Connect with expert instructors and expand your knowledge.',
    images: ['/og-image.jpg'],
  },
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
  },
  verification: {
    // Add verification codes when available
    // google: 'your-google-verification-code',
    // yandex: 'your-yandex-verification-code',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${inter.className} antialiased`}>
        <AuthProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 5000,
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  )
}