import { Sun, Moon, Plus } from 'lucide-react';
import { useStore } from '../store/useStore';

const TABS = [
  { id: 'wardrobe',    label: 'Wardrobe' },
  { id: 'camera',      label: 'Camera' },
  { id: 'outfits',     label: 'Outfits' },
  { id: 'trial',       label: 'Trial Room' },
  { id: 'colours',     label: 'Colour Guide' },
  { id: 'accessories', label: 'Accessories' },
  { id: 'migrate',     label: 'Migrate' },
];

export default function Header({ page, setPage, onAdd }) {
  const { theme, toggleTheme } = useStore();

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-ink-950/90 backdrop-blur-md border-b border-ink-100 dark:border-ink-800">
      {/* Top bar */}
      <div className="flex items-center gap-3 px-4 sm:px-6 h-14">
        <div className="flex items-center gap-2.5 mr-auto">
          {/* Logo mark */}
          <div className="w-7 h-7 rounded-lg bg-accent flex items-center justify-center flex-shrink-0">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M8 1L9.8 5.8L15 6.3L11.2 9.7L12.3 15L8 12.4L3.7 15L4.8 9.7L1 6.3L6.2 5.8L8 1Z" fill="white" />
            </svg>
          </div>
          <span className="font-display font-semibold text-lg text-ink-900 dark:text-ink-100 tracking-tight">
            Crafty<span className="text-accent">Wardrobe</span>
          </span>
        </div>

        <button
          className="btn-icon"
          onClick={toggleTheme}
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        <button
          className="btn-primary gap-1.5 px-4 py-2 text-xs"
          onClick={onAdd}
          aria-label="Add clothing"
        >
          <Plus size={14} />
          Add item
        </button>
      </div>

      {/* Nav tabs */}
      <nav className="flex overflow-x-auto scrollbar-none px-4 sm:px-6 gap-0" aria-label="Main navigation">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setPage(tab.id)}
            className={`
              relative flex-shrink-0 px-4 py-3 text-xs font-semibold
              transition-colors duration-200 border-b-2
              ${page === tab.id
                ? 'text-accent border-accent'
                : 'text-ink-500 dark:text-ink-400 border-transparent hover:text-ink-900 dark:hover:text-ink-200'
              }
            `}
            aria-current={page === tab.id ? 'page' : undefined}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </header>
  );
}
