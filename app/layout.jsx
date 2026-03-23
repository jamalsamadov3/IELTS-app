import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

export const metadata = {
  title: 'IELTS Speaking Simulator',
  description: 'Realistic IELTS Speaking test practice with AI examiner',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans min-h-screen bg-dark-bg text-text-primary antialiased">
        {children}
      </body>
    </html>
  )
}
