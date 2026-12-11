import type { Metadata } from 'next'
import { Schibsted_Grotesk } from 'next/font/google'
import './globals.css'
import '@/components/nuclear/nuclear.css'

const sans = Schibsted_Grotesk({ variable: '--font-nk', subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Advanced Nuclear Tracker',
  description:
    'Live US reactor fleet, uranium price, licensing pipeline and news, plus cash, runway, fundraising and federal awards for public advanced-nuclear companies.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <div className={`${sans.variable} nk min-h-svh flex-1`}>{children}</div>
      </body>
    </html>
  )
}
