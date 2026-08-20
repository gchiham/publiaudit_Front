"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { SignOutButton, useUser } from "@clerk/nextjs";
import {
  LayoutDashboard,
  ChartGantt,
  BadgeCheck,
  Radio,
  Megaphone,
  ChartColumnBig,
  Share2,
  Building2,
  CreditCard,
  Newspaper,
  LogOut,
  Settings,
} from "lucide-react";
import { Avatar } from "@/components/ds/avatar";
import { AnalysisStatus } from "@/components/ds/analysis-status";
import { useMe, useKpis } from "@/lib/api/hooks";

const MONITOR_ITEMS = [
  { href: "/dashboard", label: "Panel", icon: LayoutDashboard },
  { href: "/dashboard/timeline", label: "Línea de tiempo", icon: ChartGantt },
  {
    href: "/dashboard/transmisiones",
    label: "Transmisiones",
    icon: BadgeCheck,
  },
  { href: "/dashboard/fuentes", label: "Biblioteca de Medios", icon: Radio },
];

const MANAGE_ITEMS = [
  { href: "/dashboard/campanas", label: "Campañas", icon: Megaphone },
  { href: "/dashboard/reportes", label: "Reportes", icon: ChartColumnBig },
  {
    href: "/dashboard/reportes-publicos",
    label: "Reportes públicos",
    icon: Share2,
  },
  { href: "/dashboard/clientes", label: "Clientes", icon: Building2 },
  { href: "/dashboard/facturacion", label: "Facturación", icon: CreditCard },
  { href: "/dashboard/ajustes", label: "Ajustes", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useUser();
  const name =
    user?.fullName ?? user?.primaryEmailAddress?.emailAddress ?? "Usuario";
  const { data: me } = useMe();
  const { data: kpis, isLoading: kpisLoading } = useKpis();

  const isActive = (href: string) =>
    href === "/dashboard"
      ? pathname === href
      : pathname === href || pathname.startsWith(href + "/");

  return (
    <aside className="pa-side">
      {/* Brand */}
      <div className="pa-side__brand">
        <Image
          src="/publiaudit-logo.png"
          alt="PubliAudit"
          width={140}
          height={28}
          style={{ width: 140, height: "auto" }}
          priority
        />
      </div>

      {/* Navigation */}
      <nav className="pa-nav">
        <div className="pa-nav__group">Monitorear</div>
        {MONITOR_ITEMS.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`pa-nav__item${isActive(href) ? " is-active" : ""}`}
          >
            <Icon size={17} strokeWidth={isActive(href) ? 2.2 : 1.9} />
            <span className="pa-nav__label">{label}</span>
          </Link>
        ))}
        {/* News Monitor — locked add-on */}
        <div
          className="pa-nav__item"
          style={{ opacity: 0.4, cursor: "default" }}
        >
          <Newspaper size={17} strokeWidth={1.9} />
          <span className="pa-nav__label">Monitor de Noticias</span>
          <span className="pa-nav__addon-pill">Add-on</span>
        </div>

        <div className="pa-nav__group">Gestionar</div>
        {MANAGE_ITEMS.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`pa-nav__item${isActive(href) ? " is-active" : ""}`}
          >
            <Icon size={17} strokeWidth={isActive(href) ? 2.2 : 1.9} />
            <span className="pa-nav__label">{label}</span>
          </Link>
        ))}
      </nav>

      {/* Footer */}
      <div className="pa-side__foot">
        <AnalysisStatus compact kpis={kpis ?? null} isLoading={kpisLoading} />
        <div className="pa-side__user">
          <Link
            href="/dashboard/ajustes"
            className="pa-side__user-main"
            aria-label="Configuración de cuenta"
          >
            <Avatar name={name} size={30} />
            <div className="pa-side__user-text">
              <div className="pa-side__user-name">{name}</div>
              <div className="pa-side__user-role">
                {me?.client_name ?? "PubliAudit"}
              </div>
            </div>
          </Link>
          <SignOutButton redirectUrl="/sign-in">
            <button
              className="pa-side__logout"
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
            >
              <LogOut size={15} />
            </button>
          </SignOutButton>
        </div>
      </div>
    </aside>
  );
}

// Mobile header stub — renders nothing on desktop
export function MobileHeader() {
  return null;
}
