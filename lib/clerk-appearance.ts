/* ─────────────────────────────────────────────────────────────────────────
   Clerk UI Appearance — dos variantes: light (legacy) y dark (PubliAudit DS)
   ───────────────────────────────────────────────────────────────────────── */

/** Light appearance — heredado, no se usa en nuevas pantallas */
export const clerkAppearance = {
  variables: {
    colorPrimary: '#2563eb',
    colorBackground: '#ffffff',
    colorInputBackground: '#f8fafc',
    colorInputText: '#0f172a',
    colorText: '#0f172a',
    colorTextSecondary: '#64748b',
    colorNeutral: '#334155',
    borderRadius: '0.75rem',
    fontFamily: 'Inter, system-ui, sans-serif',
    fontSize: '14px',
    spacingUnit: '18px',
  },
  elements: {
    card: 'shadow-xl shadow-slate-200/60 border border-slate-100 rounded-2xl',
    headerTitle: 'text-slate-900 font-bold text-2xl tracking-tight',
    headerSubtitle: 'text-slate-500 text-sm mt-1',
    formFieldLabel: 'text-slate-700 text-sm font-semibold mb-1',
    formFieldInput: [
      'border border-slate-200 bg-white text-slate-900',
      'placeholder:text-slate-400',
      'rounded-xl px-4 py-3 text-sm',
      'focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500',
      'transition-all duration-200 shadow-sm',
    ].join(' '),
    formButtonPrimary: [
      'bg-blue-600 hover:bg-blue-700 active:bg-blue-800',
      'text-white text-sm font-semibold rounded-xl py-3',
      'transition-all duration-200',
      'shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 hover:-translate-y-0.5',
    ].join(' '),
    socialButtonsBlockButton: [
      'border border-slate-200 bg-white hover:bg-slate-50',
      'text-slate-700 font-medium text-sm rounded-xl py-2.5',
      'transition-colors duration-200 shadow-sm',
    ].join(' '),
    footerActionLink: 'text-blue-600 font-semibold hover:text-blue-700 transition-colors',
    footerActionText: 'text-slate-500 text-sm',
    dividerLine: 'bg-slate-200',
    dividerText: 'text-slate-400 text-xs font-medium',
    identityPreviewText: 'text-slate-700 font-medium',
    identityPreviewEditButton: 'text-blue-600 hover:text-blue-700 font-medium',
    otpCodeFieldInput: [
      'border-2 border-slate-200 rounded-xl',
      'focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20',
      'text-slate-900 font-bold text-lg',
    ].join(' '),
    alertText: 'text-sm font-medium',
    formFieldErrorText: 'text-red-500 text-xs font-medium mt-1',
    footer: 'opacity-50',
  },
}

/**
 * Dark appearance — PubliAudit DS
 * Usada en sign-up/[[...sign-up]] para embeber <SignUp /> con el estilo del DS
 */
export const clerkDarkAppearance = {
  variables: {
    colorPrimary: '#1CC0F9',
    colorBackground: '#12161B',
    colorInputBackground: '#12161B',
    colorInputText: '#E4E9EF',
    colorText: '#E4E9EF',
    colorTextSecondary: '#8A9099',
    colorNeutral: '#4A5060',
    colorDanger: '#EF4444',
    colorSuccess: '#22C55E',
    borderRadius: '8px',
    fontFamily: '"Hanken Grotesk", system-ui, sans-serif',
    fontSize: '14px',
    spacingUnit: '16px',
  },
  elements: {
    // Remove the white card shell — we provide our own container
    card: {
      background: 'transparent',
      border: 'none',
      boxShadow: 'none',
      padding: '4px 2px',   // pequeño padding para que los labels no se corten
      margin: '0',
      width: '100%',
    },
    // Hide Clerk's own header — we render it ourselves
    headerTitle: { display: 'none' },
    headerSubtitle: { display: 'none' },
    header: { display: 'none' },

    // Labels
    formFieldLabel: {
      fontSize: '12px',
      fontWeight: '600',
      color: '#8A9099',
      marginBottom: '6px',
    },

    // Inputs
    formFieldInput: {
      background: '#12161B',
      border: '1px solid #222730',
      borderRadius: '8px',
      color: '#E4E9EF',
      fontSize: '14px',
      padding: '12px 14px',
    },

    // Primary (submit) button
    formButtonPrimary: {
      background: '#FFFFFF',
      color: '#0B0D10',
      borderRadius: '8px',
      fontWeight: '700',
      fontSize: '14px',
      padding: '13px 16px',
      border: 'none',
    },

    // Social / OAuth buttons
    socialButtonsBlockButton: {
      background: '#12161B',
      border: '1px solid #222730',
      borderRadius: '8px',
      color: '#8A9099',
      fontSize: '13px',
      fontWeight: '500',
    },

    // Divider
    dividerLine: { background: '#161A22' },
    dividerText: { color: '#3A4050', fontSize: '11px' },

    // Footer "¿Ya tienes cuenta? Inicia sesión"
    footerActionLink: { color: '#1CC0F9', fontWeight: '600' },
    footerActionText: { color: '#3A4050', fontSize: '13px' },

    // OTP inputs (email verification)
    otpCodeFieldInput: {
      background: '#12161B',
      border: '2px solid #222730',
      borderRadius: '8px',
      color: '#E4E9EF',
      fontWeight: '700',
      fontSize: '18px',
    },

    // Error / alert
    formFieldErrorText: { color: '#FCA5A5', fontSize: '12px' },
    alertText: { fontSize: '13px' },

    // Identity preview (after entering email)
    identityPreviewText: { color: '#8A9099' },
    identityPreviewEditButton: { color: '#1CC0F9' },

    // Hide "Secured by Clerk"
    footer: { opacity: '0', height: '0', overflow: 'hidden' },
  },
}
