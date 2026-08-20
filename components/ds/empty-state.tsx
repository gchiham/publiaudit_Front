import type { LucideIcon } from 'lucide-react'

interface Props {
  icon: LucideIcon
  title: string
  description?: string
  action?: { label: string; onClick: () => void }
}

export function EmptyState({ icon: Icon, title, description, action }: Props) {
  return (
    <div className="pa-empty">
      <div className="pa-empty__icon">
        <Icon size={28} />
      </div>
      <h3 className="pa-empty__title">{title}</h3>
      {description && <p className="pa-empty__desc">{description}</p>}
      {action && (
        <button className="pa-btn pa-btn--accent pa-btn--sm" onClick={action.onClick}>
          {action.label}
        </button>
      )}
    </div>
  )
}
