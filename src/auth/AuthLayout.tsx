import type { ReactNode } from 'react'
import { ShieldCheck } from 'lucide-react'

export default function AuthLayout({ children, title }: { children: ReactNode; title: string }) {
  return (
    <main className="auth-page">
      <section className="auth-panel" aria-label={title}>
        <div className="auth-mobile-brand">
          <img src="/logos/boxoral-horizontal.png" alt="BOXORAL" />
        </div>
        {children}
      </section>
      <aside className="auth-showcase">
        <div className="auth-showcase-content">
          <img className="auth-brand" src="/logos/boxoral-horizontal.png" alt="BOXORAL" />
          <div className="auth-showcase-copy">
            <div className="auth-showcase-icon"><ShieldCheck size={22}/></div>
            <h2>Your campus voice,<br/>organised.</h2>
            <p>Report issues, share ideas and follow resolutions across your institution.</p>
          </div>
          <p className="auth-showcase-footer">Campus issue reporting and suggestions</p>
        </div>
      </aside>
    </main>
  )
}
