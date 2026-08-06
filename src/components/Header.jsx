import { Sun, Moon } from 'lucide-react';
import { useStore } from '../store/useStore';

const TABS = [
  { id: 'wardrobe',    label: 'Wardrobe' },
  { id: 'studio',     label: 'Studio' },
  { id: 'accessories', label: 'Accessories' },
  { id: 'migrate',    label: 'Migrate' },
];

export default function Header({ page, setPage, onAdd }) {
  const { theme, toggleTheme } = useStore();

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-ink-950/90 backdrop-blur-md border-b border-ink-100 dark:border-ink-800">
      {/* Top bar */}
      <div className="flex items-center gap-3 px-4 sm:px-6 h-14">
        <div className="flex items-center gap-2.5 mr-auto">
          <div
            className="flex-shrink-0 flex items-center justify-center rounded-lg"
            style={{ width: 28, height: 28, background: 'var(--accent)' }}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path d="M8 1L9.8 5.8L15 6.3L11.2 9.7L12.3 15L8 12.4L3.7 15L4.8 9.7L1 6.3L6.2 5.8L8 1Z" fill="white" />
            </svg>
          </div>
          <span className="font-display font-semibold text-lg text-ink-900 dark:text-ink-100 tracking-tight">
            Crafty<span style={{ color: 'var(--accent)' }}>Wardrobe</span>
          </span>
        </div>

        <button className="btn-icon" onClick={toggleTheme} aria-label="Toggle theme">
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        <button
          className="btn-primary gap-1.5 px-4 py-2 text-xs"
          onClick={onAdd}
          aria-label="Add clothing item"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 5v14M5 12h14" strokeLinecap="round" />
          </svg>
          Add item
        </button>
      </div>

      {/* Nav tabs */}
      <nav className="flex overflow-x-auto px-4 sm:px-6" style={{ scrollbarWidth: 'none' }}>
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setPage(tab.id)}
            className={`
              flex-shrink-0 px-4 py-3 text-xs font-semibold border-b-2 transition-colors duration-200
              ${page === tab.id
                ? 'border-current'
                : 'border-transparent text-ink-500 dark:text-ink-400 hover:text-ink-900 dark:hover:text-ink-200'
              }
            `}
            style={page === tab.id ? { color: 'var(--accent)', borderColor: 'var(--accent)' } : {}}
            aria-current={page === tab.id ? 'page' : undefined}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </header>
  );
}
