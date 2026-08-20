import { Sidebar } from '@/components/sidebar'
import { Topbar } from '@/components/topbar'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="pa-app">
      <Sidebar />
      <div className="pa-main">
        <Topbar />
        <main className="pa-content">
          {children}
        </main>
      </div>
    </div>
  )
}
