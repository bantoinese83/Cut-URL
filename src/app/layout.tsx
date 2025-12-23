import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '@/components/Providers';
import AnimatedBackground from '@/components/AnimatedBackground';
import ScrollAnimations from '@/components/ScrollAnimations';
import { ErrorBoundary } from '@/components/ErrorBoundary';

export const metadata: Metadata = {
  title: {
    default: 'Cut URL - Fast & Reliable URL Shortener',
    template: '%s | Cut URL',
  },
  description:
    'Professional URL shortening service with analytics. Create short links and track every click with real-time insights.',
  keywords: ['URL shortener', 'link shortener', 'short links', 'analytics', 'link tracking'],
  authors: [{ name: 'Cut URL' }],
  creator: 'Cut URL',
  publisher: 'Cut URL',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env['NEXT_PUBLIC_SITE_URL'] || 'https://cuturl.app'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    siteName: 'Cut URL',
    title: 'Cut URL - Fast & Reliable URL Shortener',
    description:
      'Professional URL shortening service with analytics. Create short links and track every click with real-time insights.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cut URL - Fast & Reliable URL Shortener',
    description:
      'Professional URL shortening service with analytics. Create short links and track every click with real-time insights.',
  },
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
  verification: {
    // Add your verification codes here when available
    // google: 'your-google-verification-code',
    // yandex: 'your-yandex-verification-code',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className="antialiased selection:bg-orange-500/30 selection:text-orange-200">
        <ErrorBoundary>
          <AnimatedBackground />
          <ScrollAnimations />
          <Providers>{children}</Providers>
        </ErrorBoundary>
      </body>
    </html>
  );
}
