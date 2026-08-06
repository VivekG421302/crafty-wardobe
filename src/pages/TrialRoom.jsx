import { useState } from 'react';
import { User, Shirt } from 'lucide-react';
import { useStore } from '../store/useStore';
import { EmptyState, SectionHeader } from '../components/UI';

function Mannequin() {
  return (
    <svg viewBox="0 0 160 340" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      <ellipse cx="80" cy="30" rx="22" ry="24" fill="#e8e4dc" stroke="#c8c0b4" strokeWidth="1.5" />
      <rect x="72" y="52" width="16" height="12" rx="4" fill="#e8e4dc" />
      <path d="M44 64 Q30 70 26 80 L22 140 Q22 148 30 148 L130 148 Q138 148 138 140 L134 80 Q130 70 116 64 Z" fill="#e8e4dc" stroke="#c8c0b4" strokeWidth="1.5" />
      <path d="M44 68 L18 72 L14 130 Q12 140 20 142 L28 140 L36 82 Z" fill="#e8e4dc" stroke="#c8c0b4" strokeWidth="1.5" />
      <path d="M116 68 L142 72 L146 130 Q148 140 140 142 L132 140 L124 82 Z" fill="#e8e4dc" stroke="#c8c0b4" strokeWidth="1.5" />
      <path d="M14 130 L10 180 Q8 190 16 192 L24 192 L28 140 Z" fill="#e8e4dc" stroke="#c8c0b4" strokeWidth="1.5" />
      <path d="M146 130 L150 180 Q152 190 144 192 L136 192 L132 140 Z" fill="#e8e4dc" stroke="#c8c0b4" strokeWidth="1.5" />
      <path d="M30 148 L28 180 L132 180 L130 148 Z" fill="#e8e4dc" stroke="#c8c0b4" strokeWidth="1.5" />
      <path d="M28 180 L24 280 Q22 292 32 294 L52 294 Q60 292 60 280 L62 180 Z" fill="#e8e4dc" stroke="#c8c0b4" strokeWidth="1.5" />
      <path d="M132 180 L136 280 Q138 292 128 294 L108 294 Q100 292 100 280 L98 180 Z" fill="#e8e4dc" stroke="#c8c0b4" strokeWidth="1.5" />
      <rect x="60" y="294" width="40" height="8" rx="4" fill="#c8c0b4" />
      <rect x="50" y="300" width="60" height="6" rx="3" fill="#c8c0b4" />
    </svg>
  );
}

const LAYER_POSITIONS = {
  tops:        { top: '17%', left: '10%', width: '80%', zIndex: 10 },
  outerwear:   { top: '14%', left: '6%',  width: '88%', zIndex: 12 },
  dresses:     { top: '17%', left: '8%',  width: '84%', zIndex: 10 },
  bottoms:     { top: '52%', left: '16%', width: '68%', zIndex: 9 },
  footwear:    { top: '82%', left: '20%', width: '60%', zIndex: 11 },
  accessories: { top: '4%',  left: '28%', width: '44%', zIndex: 13 },
};

export default function TrialRoom() {
  const { clothes } = useStore();
  const [active, setActive] = useState(new Set());

  const toggle = (id) => {
    const next = new Set(active);
    next.has(id) ? next.delete(id) : next.add(id);
    setActive(next);
  };

  const activePieces = [...active].map(id => clothes.find(c => c.id === id)).filter(Boolean);

  if (clothes.length === 0) {
    return <EmptyState icon={User} title="Nothing to try on" desc="Add items to your wardrobe first, then come back to mix and match them here." />;
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Trial Room"
        action={active.size > 0 && (
          <button className="text-xs text-ink-400 hover:text-red-500 transition-colors font-medium" onClick={() => setActive(new Set())}>
            Clear all
          </button>
        )}
      />
      <div className="grid lg:grid-cols-[1fr_320px] gap-5">
        {/* Mannequin panel */}
        <div className="card p-6 flex flex-col items-center">
          <div className="relative" style={{ width: 220, height: 380 }}>
            <Mannequin />
            {activePieces.map(c => {
              const pos = LAYER_POSITIONS[c.cat] || LAYER_POSITIONS.tops;
              return c.img ? (
                <img
                  key={c.id}
                  src={c.img}
                  alt={c.name}
                  className="absolute object-contain pointer-events-none"
                  style={{ top: pos.top, left: pos.left, width: pos.width, zIndex: pos.zIndex, opacity: 0.93, mixBlendMode: 'multiply', borderRadius: 8 }}
                />
              ) : null;
            })}
          </div>
          <p className="text-xs text-ink-400 dark:text-ink-500 mt-4 text-center">
            {active.size === 0 ? 'Tap items on the right to layer them' : `${active.size} item${active.size !== 1 ? 's' : ''} active`}
          </p>
        </div>

        {/* Selector */}
        <div className="card p-4">
          <p className="text-xs font-semibold text-ink-500 dark:text-ink-400 uppercase tracking-wide mb-4">Wardrobe items</p>
          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
            {clothes.map(c => {
              const isOn = active.has(c.id);
              return (
                <button
                  key={c.id}
                  onClick={() => toggle(c.id)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all duration-200 ${
                    isOn
                      ? 'border-craft-400 bg-craft-50 dark:bg-craft-900/20'
                      : 'border-ink-100 dark:border-ink-800 hover:border-craft-300 bg-white dark:bg-ink-900'
                  }`}
                >
                  <div className="w-12 h-14 rounded-lg overflow-hidden bg-craft-50 dark:bg-ink-800 flex-shrink-0 flex items-center justify-center border border-ink-100 dark:border-ink-700">
                    {c.img ? <img src={c.img} alt={c.name} className="w-full h-full object-cover" /> : <Shirt size={18} className="text-ink-300 dark:text-ink-600" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-ink-900 dark:text-ink-100 truncate">{c.name}</div>
                    <div className="text-xs text-ink-400 dark:text-ink-500 capitalize">{c.cat}</div>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${isOn ? 'border-transparent' : 'border-ink-200 dark:border-ink-700'}`}
                    style={isOn ? { background: 'var(--accent)' } : {}}
                  >
                    {isOn && <svg viewBox="0 0 16 16" className="w-full h-full p-0.5"><path d="M3 8l3.5 3.5L13 4" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none" /></svg>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
