import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Syntro Tech Student Ambassadors',
  description: 'A gamified ambassador management platform for Syntro Tech — complete tasks, earn points, refer courses, and unlock rewards.',
  keywords: ['ambassador', 'student', 'syntro tech', 'rewards', 'referral'],
  openGraph: {
    title: 'Syntro Tech Student Ambassadors',
    description: 'Join the Syntro Tech Ambassador Program and earn rewards!',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
