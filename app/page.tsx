'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import {
  Menu, X, Radio, Activity, MonitorPlay,
  FileText, LayoutDashboard, Cloud, ShieldCheck,
  Mic, Download, CheckCircle2, PlayCircle, Clock, ChevronDown,
} from 'lucide-react'

type FormStatus = 'idle' | 'submitting' | 'success'

/* ─── Smooth scroll helper (accounts for fixed header) ──────────── */
function scrollTo(hash: string) {
  return (e: React.MouseEvent) => {
    e.preventDefault()
    const el = document.getElementById(hash.replace('#', ''))
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY - 80
    window.scrollTo({ top, behavior: 'smooth' })
  }
}

/* ─── Country prefix data ────────────────────────────────────────── */
const COUNTRIES = [
  { code: '+504', flag: '🇭🇳', name: 'Honduras',       mask: '9999-9999' },
  { code: '+502', flag: '🇬🇹', name: 'Guatemala',      mask: '9999-9999' },
  { code: '+503', flag: '🇸🇻', name: 'El Salvador',    mask: '9999-9999' },
  { code: '+506', flag: '🇨🇷', name: 'Costa Rica',     mask: '9999-9999' },
  { code: '+507', flag: '🇵🇦', name: 'Panamá',         mask: '999-9999' },
  { code: '+505', flag: '🇳🇮', name: 'Nicaragua',      mask: '9999-9999' },
  { code: '+52',  flag: '🇲🇽', name: 'México',         mask: '999 999-9999' },
  { code: '+57',  flag: '🇨🇴', name: 'Colombia',       mask: '999 999-9999' },
  { code: '+58',  flag: '🇻🇪', name: 'Venezuela',      mask: '999-999-9999' },
  { code: '+1',   flag: '🇺🇸', name: 'Estados Unidos', mask: '(999) 999-9999' },
  { code: '+34',  flag: '🇪🇸', name: 'España',         mask: '999 999 999' },
  { code: '+54',  flag: '🇦🇷', name: 'Argentina',      mask: '999 9999-9999' },
  { code: '+56',  flag: '🇨🇱', name: 'Chile',          mask: '9 9999-9999' },
  { code: '+51',  flag: '🇵🇪', name: 'Perú',           mask: '999 999-999' },
  { code: '+55',  flag: '🇧🇷', name: 'Brasil',         mask: '(99) 9 9999-9999' },
]

/* ─── Phone input with country prefix ───────────────────────────── */
function PhoneInput() {
  const [open, setOpen]           = useState(false)
  const [selected, setSelected]   = useState(COUNTRIES[0])
  const [number, setNumber]       = useState('')
  const ref                       = useRef<HTMLDivElement>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  return (
    <div ref={ref} className="relative">
      <label className="block text-sm font-bold text-slate-700 mb-1.5">Teléfono (Opcional)</label>
      <div className="flex rounded-xl border border-slate-200 overflow-visible focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all bg-slate-50">
        {/* Country selector trigger */}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="flex items-center gap-1.5 px-3 py-3 border-r border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors shrink-0 rounded-l-xl"
        >
          <span className="text-base leading-none">{selected.flag}</span>
          <span className="text-slate-600">{selected.code}</span>
          <ChevronDown
            size={14}
            className={`text-slate-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          />
        </button>

        {/* Number input */}
        <input
          type="tel"
          name="telefono"
          value={number}
          onChange={e => setNumber(e.target.value)}
          placeholder={selected.mask.replace(/9/g, '0')}
          className="flex-1 px-3 py-3 text-sm text-slate-900 font-medium bg-transparent outline-none placeholder:text-slate-400 min-w-0"
        />
      </div>

      {/* Dropdown */}
      {open && (
        <div className="absolute left-0 top-full mt-1.5 w-72 bg-white rounded-xl border border-slate-200 shadow-xl z-50 overflow-hidden">
          <div className="max-h-56 overflow-y-auto py-1">
            {COUNTRIES.map(c => (
              <button
                key={c.code}
                type="button"
                onClick={() => { setSelected(c); setOpen(false) }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-blue-50 transition-colors text-left ${
                  selected.code === c.code ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-700'
                }`}
              >
                <span className="text-base leading-none">{c.flag}</span>
                <span className="flex-1 font-medium">{c.name}</span>
                <span className="text-slate-400 text-xs font-mono">{c.code}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

/* ─── Nav links ──────────────────────────────────────────────────── */
const navLinks = [
  { name: 'Inicio',     href: '#inicio' },
  { name: 'Plataforma', href: '#plataforma' },
  { name: 'Precios',    href: '#precios' },
  { name: 'Beneficios', href: '#beneficios' },
]

/* ═══════════════════════════════════════════════════════════════════
   Page
═══════════════════════════════════════════════════════════════════ */
export default function LandingPage() {
  const [isScrolled, setIsScrolled]         = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [formStatus, setFormStatus]         = useState<FormStatus>('idle')

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setFormStatus('submitting')
    setTimeout(() => {
      setFormStatus('success')
      setTimeout(() => setFormStatus('idle'), 3000)
      ;(e.target as HTMLFormElement).reset()
    }, 1500)
  }

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900">

      {/* ── Navigation ───────────────────────────────────────────── */}
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          isScrolled
            ? 'bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm py-3'
            : 'bg-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          {/* Logo */}
          <a href="#inicio" onClick={scrollTo('#inicio')} className="group hover:opacity-80 transition-opacity">
            <Image
              src="/publiaudit-logo.png"
              alt="PubliAudit"
              width={160}
              height={50}
              style={{ width: 160, height: 'auto' }}
              priority
            />
          </a>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-8">
            <ul className="flex items-center gap-8 text-sm font-bold text-slate-600">
              {navLinks.map((l) => (
                <li key={l.name}>
                  <a
                    href={l.href}
                    onClick={scrollTo(l.href)}
                    className="hover:text-blue-600 transition-colors relative after:absolute after:bottom-[-3px] after:left-0 after:w-0 after:h-[2px] after:bg-blue-600 after:transition-all hover:after:w-full"
                  >
                    {l.name}
                  </a>
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-4">
              <Link href="/sign-in" className="text-sm font-bold text-slate-600 hover:text-blue-600 transition-colors">
                Login
              </Link>
              <a
                href="#contacto"
                onClick={scrollTo('#contacto')}
                className="bg-slate-900 hover:bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-bold transition-all shadow-lg shadow-slate-900/20 hover:shadow-blue-600/30 hover:-translate-y-0.5"
              >
                Agendar Demo
              </a>
            </div>
          </nav>

          {/* Mobile hamburger */}
          <button className="md:hidden p-2 text-slate-600" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 w-full bg-white border-b border-slate-200 shadow-xl px-4 py-6 flex flex-col gap-4">
            {navLinks.map((l) => (
              <a
                key={l.name}
                href={l.href}
                onClick={(e) => { scrollTo(l.href)(e); setMobileMenuOpen(false) }}
                className="text-base font-bold text-slate-800 py-2 border-b border-slate-100"
              >
                {l.name}
              </a>
            ))}
            <div className="flex flex-col gap-3 mt-4">
              <Link
                href="/sign-in"
                className="w-full text-center py-3 text-sm font-bold text-slate-600 bg-slate-50 rounded-lg border border-slate-200"
                onClick={() => setMobileMenuOpen(false)}
              >
                Login
              </Link>
              <a
                href="#contacto"
                onClick={(e) => { scrollTo('#contacto')(e); setMobileMenuOpen(false) }}
                className="w-full text-center py-3 bg-blue-600 text-white rounded-lg text-sm font-bold shadow-lg shadow-blue-600/30"
              >
                Agendar Demo
              </a>
            </div>
          </div>
        )}
      </header>

      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section id="inicio" className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] bg-gradient-to-b from-blue-50/80 to-transparent -z-10 rounded-full blur-3xl opacity-70" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-xs font-bold tracking-wide uppercase mb-8 shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500" />
            </span>
            Plataforma Cloud 24/7
          </div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tight text-slate-900 mb-6 max-w-4xl mx-auto leading-tight">
            Auditoría inteligente de{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500">
              medios ATL
            </span>{' '}
            en tiempo real.
          </h1>

          <p className="text-lg md:text-xl text-slate-600 mb-10 max-w-2xl mx-auto font-medium leading-relaxed">
            Capturamos radio y televisión 24/7, detectamos anuncios con IA, generamos clips exactos
            y entregamos reportes de evidencia listos para descargar.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="#contacto"
              onClick={scrollTo('#contacto')}
              className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl text-base font-bold transition-all shadow-xl shadow-blue-600/30 hover:-translate-y-1 hover:shadow-blue-600/40"
            >
              Agendar demostración
            </a>
            <a
              href="#plataforma"
              onClick={scrollTo('#plataforma')}
              className="w-full sm:w-auto bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 px-8 py-4 rounded-xl text-base font-bold transition-all shadow-sm hover:-translate-y-1"
            >
              Ver características
            </a>
          </div>
        </div>

        {/* Dashboard mockup */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-20 relative">
          <div className="relative rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl shadow-slate-900/50 overflow-hidden ring-1 ring-white/10 transform hover:scale-[1.01] transition-transform duration-500">
            {/* Window chrome */}
            <div className="flex items-center px-4 py-3 bg-slate-950/50 border-b border-slate-800">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500/80" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                <div className="w-3 h-3 rounded-full bg-green-500/80" />
              </div>
              <div className="mx-auto text-xs font-medium text-slate-500 flex items-center gap-2">
                <ShieldCheck size={14} /> app.publiaudit.com
              </div>
            </div>

            <div className="flex h-[400px] md:h-[500px]">
              {/* Sidebar */}
              <div className="w-56 bg-slate-950 border-r border-slate-800 hidden md:flex flex-col p-4">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 px-3">Menú Principal</div>
                <div className="space-y-1">
                  <div className="flex items-center gap-3 px-3 py-2 bg-blue-600/10 text-blue-400 rounded-lg font-medium text-sm">
                    <LayoutDashboard size={18} /> Resumen
                  </div>
                  <div className="flex items-center gap-3 px-3 py-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 rounded-lg font-medium text-sm transition-colors cursor-pointer">
                    <MonitorPlay size={18} /> Detecciones
                  </div>
                  <div className="flex items-center gap-3 px-3 py-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 rounded-lg font-medium text-sm transition-colors cursor-pointer">
                    <FileText size={18} /> Reportes
                  </div>
                </div>
              </div>

              {/* Main area */}
              <div className="flex-1 bg-slate-900 p-4 md:p-6 lg:p-8 overflow-hidden flex flex-col gap-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'Anuncios Hoy',      val: '1,432', color: 'text-white' },
                    { label: 'Canales TV Activos', val: '12',    color: 'text-emerald-400' },
                    { label: 'Radios Activas',     val: '45',    color: 'text-cyan-400' },
                    { label: 'Última Detección',   val: 'Hace 2m', color: 'text-slate-300' },
                  ].map((stat) => (
                    <div key={stat.label} className="bg-slate-800/50 border border-slate-700/50 p-4 rounded-xl">
                      <div className="text-xs font-medium text-slate-400 mb-1">{stat.label}</div>
                      <div className={`text-2xl font-black tracking-tight ${stat.color}`}>{stat.val}</div>
                    </div>
                  ))}
                </div>

                <div className="flex-1 grid md:grid-cols-3 gap-6 overflow-hidden">
                  <div className="md:col-span-2 bg-slate-800/50 border border-slate-700/50 rounded-xl p-5 flex flex-col">
                    <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                      <Activity size={16} className="text-blue-400" /> Actividad de pauta (24h)
                    </h3>
                    <div className="flex-1 flex items-end gap-2 pb-2">
                      {[40, 70, 45, 90, 65, 80, 30, 50, 85, 60, 100, 75].map((h, i) => (
                        <div key={i} className="flex-1 flex flex-col justify-end group">
                          <div
                            className={`w-full rounded-t-sm transition-all duration-500 group-hover:opacity-90 ${i % 3 === 0 ? 'bg-cyan-500' : 'bg-blue-600'}`}
                            style={{ height: `${h}%` }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5 hidden md:flex flex-col">
                    <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                      <Clock size={16} className="text-cyan-400" /> Feed en vivo
                    </h3>
                    <div className="flex-1 flex flex-col gap-4 overflow-hidden relative">
                      {[
                        { title: 'Campaña Verano', time: '10:45 AM', channel: 'Canal 5' },
                        { title: 'Promo Banco',    time: '10:42 AM', channel: 'Radio Activa' },
                        { title: 'Spot Gobierno',  time: '10:38 AM', channel: 'Canal 11' },
                        { title: 'Campaña Verano', time: '10:30 AM', channel: 'Mega FM' },
                      ].map((item, i) => (
                        <div key={i} className="flex gap-3 items-center">
                          <div className="w-10 h-8 rounded bg-slate-700 flex-shrink-0 flex items-center justify-center">
                            <PlayCircle size={14} className="text-white/50" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-slate-200">{item.title}</div>
                            <div className="text-[10px] text-slate-500">{item.time} • {item.channel}</div>
                          </div>
                        </div>
                      ))}
                      <div className="absolute bottom-0 inset-x-0 h-16 bg-gradient-to-t from-slate-800 to-transparent" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────────── */}
      <section id="plataforma" className="py-24 bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-4 tracking-tight">
              Diseñado para la operación real.
            </h2>
            <p className="text-lg text-slate-600 font-medium">
              Todo lo que agencias, medios e instituciones necesitan para obtener
              evidencia real, verificable y ordenada.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { Icon: Radio,           title: 'Captura 24/7 de señales',   desc: 'Grabación continua por streaming para mantener respaldo permanente de emisiones en radio y TV.' },
              { Icon: Mic,             title: 'Detección Automatizada',    desc: 'Reconocimiento avanzado de audio/video para identificar inserciones publicitarias con exactitud.' },
              { Icon: Download,        title: 'Clips y Evidencia',         desc: 'Generación automática de clips con enlaces individuales para visualizar, descargar y auditar.' },
              { Icon: LayoutDashboard, title: 'Dashboard para Clientes',   desc: 'Accesos diferenciados con métricas, actividad en tiempo real y registro histórico de pauta.' },
              { Icon: FileText,        title: 'Reportes PDF / Excel',      desc: 'Exportación de informes detallados con fechas, horas, duración, fuente y la evidencia asociada.' },
              { Icon: Cloud,           title: 'Infraestructura Cloud',     desc: 'Operación alojada en la nube 100% segura para garantizar alta disponibilidad ante cualquier fallo local.' },
            ].map(({ Icon, title, desc }) => (
              <div
                key={title}
                className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm hover:shadow-xl hover:shadow-blue-500/5 hover:-translate-y-1 transition-all duration-300 group"
              >
                <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                  <Icon size={28} strokeWidth={2} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
                <p className="text-slate-600 leading-relaxed font-medium">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Workflow ─────────────────────────────────────────────── */}
      <section className="py-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-4 tracking-tight">
              Flujo de trabajo inteligente
            </h2>
            <p className="text-lg text-slate-600 font-medium">
              Desde la transmisión en vivo hasta el reporte entregado al cliente, sin intervención manual.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 relative">
            <div className="hidden lg:block absolute top-1/2 left-0 w-full h-0.5 bg-slate-100 -translate-y-1/2 -z-10" />
            {[
              { step: '01', title: 'Captura',        desc: 'Señales de TV y Radio registradas en vivo.' },
              { step: '02', title: 'Reconocimiento', desc: 'La IA analiza y hace match con la campaña.' },
              { step: '03', title: 'Registro Exacto',desc: 'Guardado con timestamp, duración y medio.' },
              { step: '04', title: 'Evidencia',      desc: 'Clips y reportes listos para auditoría.' },
            ].map((item, i) => (
              <div key={item.step} className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm relative group hover:border-blue-300 transition-colors">
                <div className="text-6xl font-black text-slate-50 absolute -top-4 -right-2 -z-10 group-hover:text-blue-50 transition-colors select-none">
                  {item.step}
                </div>
                <div className="w-12 h-12 bg-slate-900 text-white rounded-full flex items-center justify-center font-bold text-lg mb-6 shadow-md">
                  {i + 1}
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{item.title}</h3>
                <p className="text-slate-600 text-sm font-medium">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ──────────────────────────────────────────────── */}
      <section id="precios" className="py-24 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-black mb-4 tracking-tight">Planes diseñados para crecer</h2>
            <p className="text-lg text-slate-400 font-medium">Inicia con un piloto y escala a operaciones empresariales masivas.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 items-center max-w-5xl mx-auto">
            {/* Piloto */}
            <div className="bg-slate-800 rounded-3xl p-8 border border-slate-700">
              <h3 className="text-2xl font-bold mb-2">Piloto</h3>
              <p className="text-slate-400 text-sm mb-6 min-h-[40px]">Para validar la plataforma con señales limitadas.</p>
              <div className="mb-6">
                <span className="text-sm font-bold text-slate-400 uppercase tracking-wider">Desde</span>
                <div className="text-4xl font-black mt-1">$X <span className="text-lg text-slate-500 font-medium">/mes</span></div>
              </div>
              <ul className="space-y-4 mb-8">
                {['1 TV + 8 Radios 24/7','Dashboard Básico','Clips automáticos','Reportes PDF/Excel'].map(f => (
                  <li key={f} className="flex items-center gap-3 text-slate-300 font-medium text-sm">
                    <CheckCircle2 size={18} className="text-blue-400 flex-shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              <a href="#contacto" onClick={scrollTo('#contacto')} className="block w-full py-3 px-4 bg-slate-700 hover:bg-slate-600 text-center rounded-xl font-bold transition-colors">Solicitar Piloto</a>
            </div>

            {/* Profesional */}
            <div className="bg-gradient-to-b from-blue-600 to-blue-800 rounded-3xl p-8 border border-blue-500 shadow-2xl shadow-blue-900/50 transform md:-translate-y-4 relative">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-cyan-400 text-slate-900 text-xs font-black px-4 py-1.5 rounded-full uppercase tracking-wider shadow-lg">
                Más Popular
              </div>
              <h3 className="text-2xl font-bold mb-2">Profesional</h3>
              <p className="text-blue-200 text-sm mb-6 min-h-[40px]">Para campañas que exigen control total y trazabilidad.</p>
              <div className="mb-6">
                <span className="text-sm font-bold text-blue-300 uppercase tracking-wider">Cotizable</span>
                <div className="text-4xl font-black mt-1">A medida</div>
              </div>
              <ul className="space-y-4 mb-8">
                {['Múltiples canales TV/Radio','Dashboard Avanzado','Reportes Programados','Usuarios y Roles','Enlaces de Evidencia API'].map(f => (
                  <li key={f} className="flex items-center gap-3 text-white font-medium text-sm">
                    <CheckCircle2 size={18} className="text-cyan-400 flex-shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              <a href="#contacto" onClick={scrollTo('#contacto')} className="block w-full py-3 px-4 bg-white text-blue-700 hover:bg-slate-50 text-center rounded-xl font-black transition-colors shadow-lg">Agendar Demostración</a>
            </div>

            {/* Empresarial */}
            <div className="bg-slate-800 rounded-3xl p-8 border border-slate-700">
              <h3 className="text-2xl font-bold mb-2">Empresarial</h3>
              <p className="text-slate-400 text-sm mb-6 min-h-[40px]">Solución integral para grandes operaciones mediáticas.</p>
              <div className="mb-6">
                <span className="text-sm font-bold text-slate-400 uppercase tracking-wider">SLA Dedicado</span>
                <div className="text-4xl font-black mt-1">Corporativo</div>
              </div>
              <ul className="space-y-4 mb-8">
                {['Integraciones y API custom','Soporte Prioritario 24/7','Almacenamiento Extendido','Capacitación In-house'].map(f => (
                  <li key={f} className="flex items-center gap-3 text-slate-300 font-medium text-sm">
                    <CheckCircle2 size={18} className="text-blue-400 flex-shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              <a href="#contacto" onClick={scrollTo('#contacto')} className="block w-full py-3 px-4 bg-slate-700 hover:bg-slate-600 text-center rounded-xl font-bold transition-colors">Contactar Ventas</a>
            </div>
          </div>
        </div>
      </section>

      {/* ── Benefits strip ───────────────────────────────────────── */}
      <div id="beneficios" className="bg-blue-600 py-12 border-b border-blue-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: 'Vigilancia 24/7',     desc: 'Monitoreo ininterrumpido todos los días del año.' },
              { title: 'Perfiles Seguros',    desc: 'Control de accesos para tu equipo y clientes.' },
              { title: 'Alta Disponibilidad', desc: 'Operación cloud robusta a prueba de fallos.' },
              { title: 'Respaldo Cloud',      desc: 'Datos y evidencias encriptadas y protegidas.' },
            ].map(item => (
              <div key={item.title} className="flex items-center gap-4 text-white">
                <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
                  <ShieldCheck size={24} className="text-cyan-300" />
                </div>
                <div>
                  <h4 className="font-bold text-base">{item.title}</h4>
                  <p className="text-blue-100 text-sm font-medium leading-tight mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Contact ──────────────────────────────────────────────── */}
      <section id="contacto" className="py-24 bg-slate-50 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-200 overflow-hidden flex flex-col lg:flex-row">

            {/* Left dark panel */}
            <div className="lg:w-2/5 bg-slate-900 p-10 lg:p-12 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 rounded-full bg-blue-600/20 blur-3xl" />
              <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-64 h-64 rounded-full bg-cyan-600/20 blur-3xl" />
              <div className="relative z-10 h-full flex flex-col justify-between">
                <div>
                  <h2 className="text-3xl font-black mb-4 tracking-tight">Verificá tu pauta en segundos.</h2>
                  <p className="text-slate-400 font-medium leading-relaxed mb-8">
                    Solicita una demostración y descubre cómo PubliAudit transforma las transmisiones
                    en vivo en métricas accionables y evidencia verificable.
                  </p>
                  <div className="space-y-4 mb-12">
                    {['Implementación piloto inmediata','Acceso multiplataforma','Exportación de datos brutos','Soporte técnico dedicado'].map(item => (
                      <div key={item} className="flex items-center gap-3 font-medium text-slate-300">
                        <CheckCircle2 size={20} className="text-blue-500 flex-shrink-0" /> {item}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-white/5 rounded-xl p-6 border border-white/10 backdrop-blur-sm">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                      <Activity className="text-white" />
                    </div>
                    <div>
                      <div className="font-bold text-lg">Hablemos</div>
                      <a href="mailto:contacto@publiaudit.com" className="text-blue-400 text-sm font-medium hover:text-blue-300 transition-colors">
                        contacto@publiaudit.com
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right form panel */}
            <div className="lg:w-3/5 p-10 lg:p-12">
              <h3 className="text-2xl font-bold text-slate-900 mb-6">Solicitud de Demostración</h3>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">Nombre completo</label>
                    <input type="text" required className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all text-slate-900 font-medium" placeholder="Ej. Carlos Martínez" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">Empresa / Agencia</label>
                    <input type="text" required className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all text-slate-900 font-medium" placeholder="Nombre de la entidad" />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">Correo corporativo</label>
                    <input type="email" required className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all text-slate-900 font-medium" placeholder="carlos@empresa.com" />
                  </div>
                  {/* Phone with country prefix */}
                  <PhoneInput />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Interés principal</label>
                  <select className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all text-slate-900 font-medium appearance-none">
                    <option>Monitoreo de anuncios ATL</option>
                    <option>Reportes para campañas políticas</option>
                    <option>Dashboard para clientes de agencia</option>
                    <option>Solución corporativa a medida</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Mensaje adicional</label>
                  <textarea
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all text-slate-900 font-medium resize-none"
                    placeholder="Cuéntanos brevemente sobre tu necesidad de monitoreo..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={formStatus !== 'idle'}
                  className={`w-full py-4 rounded-xl text-white font-bold text-lg transition-all shadow-lg flex justify-center items-center gap-2
                    ${formStatus === 'idle'       ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/30 hover:-translate-y-1' : ''}
                    ${formStatus === 'submitting' ? 'bg-slate-500 cursor-wait' : ''}
                    ${formStatus === 'success'    ? 'bg-emerald-500 shadow-emerald-500/30' : ''}
                  `}
                >
                  {formStatus === 'idle'       && 'Enviar Solicitud'}
                  {formStatus === 'submitting' && (<><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Enviando...</>)}
                  {formStatus === 'success'    && (<><CheckCircle2 size={24} /> ¡Solicitud Enviada!</>)}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────── */}
      <footer className="bg-slate-950 pt-16 pb-8 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-12">
            <Image
              src="/publiaudit-logo.png"
              alt="PubliAudit"
              width={150}
              height={46}
              style={{ width: 150, height: 'auto' }}
              className="brightness-0 invert"
            />
            <nav className="flex flex-wrap justify-center gap-6 text-sm font-bold text-slate-400">
              {['inicio','plataforma','precios','contacto'].map(s => (
                <a key={s} href={`#${s}`} onClick={scrollTo(`#${s}`)} className="hover:text-white transition-colors capitalize">{s}</a>
              ))}
            </nav>
          </div>
          <div className="pt-8 border-t border-slate-800/50 flex flex-col md:flex-row justify-between items-center gap-4 text-sm">
            <p className="text-slate-500 font-medium">&copy; {new Date().getFullYear()} PubliAudit. Todos los derechos reservados.</p>
            <p className="text-slate-500 font-medium">Powered by <span className="text-white font-bold">AdSignal | Honduras</span></p>
          </div>
        </div>
      </footer>
    </div>
  )
}
