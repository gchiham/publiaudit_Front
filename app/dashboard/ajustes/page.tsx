'use client'
import { useState } from 'react'
import { User, Bell, Shield, CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'
import { Card } from '@/components/ds/card'
import { Avatar } from '@/components/ds/avatar'
import { Badge } from '@/components/ds/badge'
import { useMe } from '@/lib/api/hooks'
import { changePassword } from '@/lib/api/mutations'
import { useAuth } from '@clerk/nextjs'

const SECTIONS = [
  { id: 'account',       title: 'Cuenta',          icon: User },
  { id: 'notifications', title: 'Notificaciones',  icon: Bell },
  { id: 'security',      title: 'Seguridad',       icon: Shield },
] as const

type SectionId = typeof SECTIONS[number]['id']

const NOTIFICATION_PREFS = [
  { label: 'Alertas de emisión en tiempo real',  enabled: true  },
  { label: 'Resumen diario por email (07:00)',   enabled: true  },
  { label: 'Alerta cuando cobertura < 80%',     enabled: true  },
  { label: 'Reporte semanal los lunes',          enabled: false },
  { label: 'Notificaciones push en el navegador', enabled: false },
]

export default function AjustesPage() {
  const { data: me } = useMe()
  const { getToken } = useAuth()
  const [activeSection, setActiveSection] = useState<SectionId>('account')

  const displayName = me?.email ?? 'Usuario'
  const organization = me?.client_name ?? '—'
  const roleBadge = me?.role === 'admin' ? 'Administrador' : 'Viewer'

  const [currentPw, setCurrentPw] = useState('')
  const [newPw, setNewPw] = useState('')
  const [confirmPw, setConfirmPw] = useState('')
  const [pwStatus, setPwStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [pwError, setPwError] = useState('')

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault()
    if (newPw !== confirmPw) {
      setPwError('Las contraseñas nuevas no coinciden.')
      return
    }
    setPwStatus('loading')
    setPwError('')
    try {
      await changePassword(currentPw, newPw, getToken)
      setPwStatus('success')
      setCurrentPw('')
      setNewPw('')
      setConfirmPw('')
      toast.success('Contraseña actualizada correctamente')
    } catch (err: unknown) {
      setPwStatus('error')
      const msg = err instanceof Error ? err.message : 'Error al cambiar la contraseña.'
      setPwError(msg)
      toast.error(msg)
    }
  }

  return (
    <div className="pa-screen">
      <div className="pa-pagehead">
        <div>
          <p className="pa-pagehead__eyebrow">Configuración</p>
          <h1 className="pa-pagehead__title">Ajustes</h1>
          <p className="pa-pagehead__sub">Gestiona tu cuenta, preferencias y seguridad.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 'var(--space-6)', alignItems: 'start' }}>
        {/* Sidebar navigation */}
        <Card>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {SECTIONS.map(s => {
              const Icon = s.icon
              const isActive = activeSection === s.id
              return (
                <button key={s.id} onClick={() => setActiveSection(s.id)} style={{
                  display: 'flex', alignItems: 'center', gap: 10, width: '100%',
                  padding: '10px 14px', border: 'none', cursor: 'pointer',
                  borderRadius: 'var(--radius-md)', textAlign: 'left',
                  background: isActive ? 'var(--accent-soft)' : 'transparent',
                  color: isActive ? 'var(--accent-text)' : 'var(--text-secondary)',
                  fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)',
                  fontWeight: isActive ? 600 : 500,
                  transition: 'background 180ms, color 180ms',
                }}>
                  <Icon size={16} />
                  {s.title}
                </button>
              )
            })}
          </div>
        </Card>

        {/* Main content */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>

          {/* ── Account section ── */}
          {activeSection === 'account' && (
            <Card title="Perfil">
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, paddingBottom: 16, marginBottom: 16, borderBottom: '1px solid var(--border-subtle)' }}>
                <Avatar name={displayName} size={56} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: 'var(--text-base)', color: 'var(--text-strong)' }}>{displayName}</div>
                  <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-tertiary)' }}>{me?.email ?? ''}</div>
                  <div style={{ marginTop: 6 }}><Badge tone="info">{roleBadge}</Badge></div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
                {[
                  { label: 'Nombre completo', value: displayName },
                  { label: 'Organización', value: organization },
                  { label: 'Correo electrónico', value: me?.email ?? '—' },
                  { label: 'Zona horaria', value: 'América/Tegucigalpa (UTC-6)' },
                ].map(f => (
                  <div key={f.label}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>{f.label}</div>
                    <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-primary)', padding: '9px 12px', background: 'var(--surface-3)', border: '1px solid var(--border-strong)', borderRadius: 'var(--radius-md)' }}>{f.value}</div>
                  </div>
                ))}
              </div>

              {/* Change password form */}
              <form onSubmit={handleChangePassword} style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-strong)' }}>Cambiar contraseña</div>
                {[
                  { label: 'Contraseña actual', value: currentPw, onChange: setCurrentPw },
                  { label: 'Nueva contraseña', value: newPw, onChange: setNewPw },
                  { label: 'Confirmar nueva contraseña', value: confirmPw, onChange: setConfirmPw },
                ].map(field => (
                  <div key={field.label}>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>{field.label}</label>
                    <input
                      type="password"
                      value={field.value}
                      onChange={e => field.onChange(e.target.value)}
                      required
                      className="pa-input"
                    />
                  </div>
                ))}
                {pwError && (
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--danger-fg)' }}>{pwError}</div>
                )}
                {pwStatus === 'success' && (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 'var(--text-xs)', color: 'var(--success-fg)', fontWeight: 600 }}>
                    <CheckCircle2 size={13} /> Contraseña actualizada correctamente.
                  </div>
                )}
                <div>
                  <button
                    type="submit"
                    className="pa-btn pa-btn--accent pa-btn--sm"
                    disabled={pwStatus === 'loading'}
                  >
                    {pwStatus === 'loading' ? 'Guardando…' : 'Cambiar contraseña'}
                  </button>
                </div>
              </form>
            </Card>
          )}

          {/* ── Notifications section ── */}
          {activeSection === 'notifications' && (
            <Card title="Preferencias de notificación">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {NOTIFICATION_PREFS.map((p, i) => (
                  <div key={p.label} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '14px 0', borderBottom: i < NOTIFICATION_PREFS.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                  }}>
                    <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-primary)' }}>{p.label}</div>
                    <div style={{
                      width: 42, height: 24, borderRadius: 999,
                      background: p.enabled ? 'var(--accent)' : 'var(--surface-3)',
                      border: '1px solid ' + (p.enabled ? 'var(--accent)' : 'var(--border-default)'),
                      position: 'relative', cursor: 'pointer', flexShrink: 0, transition: 'background 200ms, border-color 200ms',
                    }}>
                      <div style={{
                        position: 'absolute', top: 3, left: p.enabled ? 20 : 3,
                        width: 16, height: 16, borderRadius: '50%', background: '#fff',
                        transition: 'left 200ms ease', boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                      }} />
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--border-subtle)', fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>
                Las notificaciones se envían al correo asociado a tu cuenta.
              </div>
            </Card>
          )}

          {/* ── Security section ── */}
          {activeSection === 'security' && (
            <Card title="Seguridad">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {/* 2FA */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                  <div>
                    <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-strong)' }}>Autenticación en dos factores</div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)', marginTop: 3 }}>Protege tu cuenta con un segundo factor de verificación.</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 'var(--text-xs)', color: 'var(--success-fg)', fontWeight: 600 }}>
                      <CheckCircle2 size={13} /> Activado
                    </span>
                    <button className="pa-btn pa-btn--secondary pa-btn--sm">Configurar</button>
                  </div>
                </div>

                {/* Sessions */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0' }}>
                  <div>
                    <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-strong)' }}>Sesiones activas</div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)', marginTop: 3 }}>
                      1 sesión activa · Último acceso: hoy
                    </div>
                  </div>
                  <button className="pa-btn pa-btn--secondary pa-btn--sm">Ver sesiones</button>
                </div>
              </div>
            </Card>
          )}

        </div>
      </div>
    </div>
  )
}
