interface HeaderProps {
  title?: string
  onMenuClick?: () => void
  breadcrumb?: { label: string; to?: string }[]
}

export function Header({ title, onMenuClick, breadcrumb }: HeaderProps) {
  return (
    <header className="flex h-16 items-center gap-4 border-b border-slate-200 bg-white px-4 lg:px-6">
      <button
        type="button"
        onClick={onMenuClick}
        className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        aria-label="Open menu"
      >
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {breadcrumb && breadcrumb.length > 0 ? (
        <nav className="flex items-center gap-2 text-sm">
          {breadcrumb.map((item, index) => (
            <span key={item.label} className="flex items-center gap-2">
              {index > 0 && <span className="text-slate-300">/</span>}
              <span className={index === breadcrumb.length - 1 ? 'font-medium text-slate-900' : 'text-slate-500'}>
                {item.label}
              </span>
            </span>
          ))}
        </nav>
      ) : (
        title && <h2 className="text-sm font-medium text-slate-500 lg:hidden">{title}</h2>
      )}
    </header>
  )
}
