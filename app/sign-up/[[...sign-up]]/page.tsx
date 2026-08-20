'use client'
import { SignUp } from '@clerk/nextjs'
import Image from 'next/image'
import { clerkDarkAppearance } from '@/lib/clerk-appearance'
import { WordGalaxy } from '@/components/word-galaxy'

export default function SignUpPage() {
  return (
    <div className="pa-auth">
      {/* ── Left panel — Word Galaxy ─────────────────────────────── */}
      <div className="pa-auth__left">
        <div className="pa-auth__glow" />
        <div className="pa-auth__glow pa-auth__glow--top" />
        <WordGalaxy />

        <a href="https://publiaudit.com" className="pa-auth__logo">
          <Image
            src="/publiaudit-logo.png" alt="PubliAudit" width={160} height={32}
            style={{ width: 150, height: 'auto', filter: 'brightness(0) invert(1)', opacity: 0.92 }}
            priority
          />
        </a>

        <div className="pa-auth__tagline">
          <p className="pa-auth__tagline-text">
            Monitoreo de medios para agencias y anunciantes en Honduras
          </p>
          <div className="pa-auth__tagline-hint">
            Mueve el cursor para explorar
          </div>
        </div>

        <div className="pa-auth__credit">
          <span className="pa-auth__credit-label">Desarrollado por</span>
          <span className="pa-auth__credit-name">
            <span className="pa-auth__credit-dot" />
            AdSignal
          </span>
        </div>
      </div>

      {/* ── Right panel — Clerk form ─────────────────────────────── */}
      <div className="pa-auth__right">
        <div className="pa-auth__form">
          <h2 className="pa-auth__title">Solicitar acceso</h2>
          <p className="pa-auth__subtitle">
            Crea tu cuenta para empezar a monitorear
          </p>
          <SignUp
            appearance={clerkDarkAppearance}
            signInUrl="/sign-in"
            forceRedirectUrl="/dashboard"
          />
        </div>
      </div>
    </div>
  )
}
