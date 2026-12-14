import { HeadContent, Link, Scripts, createRootRoute } from '@tanstack/react-router'
import { Toaster } from '@/components/ui/sonner'
import { savedGuestPlanScript } from '@/guest/guest-plan-key'

import interLatin from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url'
import favicon from '../favicon.svg?url'
import appCss from '../styles.css?url'

const themeScript = `{
  let t
  try { t = localStorage.getItem('theme') } catch {}
  if (t !== 'light' && t !== 'dark') t = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  document.documentElement.dataset.theme = t
  document.documentElement.classList.toggle('dark', t === 'dark')
}`

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'NSM' },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      {
        rel: 'preload',
        href: interLatin,
        as: 'font',
        type: 'font/woff2',
        crossOrigin: 'anonymous',
      },
      { rel: 'icon', href: favicon, type: 'image/svg+xml' },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript + savedGuestPlanScript }} />
        <HeadContent />
      </head>
      <body>
        {children}
        <footer className="flex justify-center p-4 text-xs text-muted-foreground">
          <Link to="/privacy" className="hover:text-foreground hover:underline">
            Privacy
          </Link>
        </footer>
        <Toaster />
        <Scripts />
      </body>
    </html>
  )
}
