import { useState, useRef, useEffect, useCallback } from 'react';
import { Shirt, Sparkles, Palette, X, Plus, Trash2, Info } from 'lucide-react';
import { useStore } from '../store/useStore';
import { COLOUR_PAIRS, STYLE_TIPS, PALETTE } from '../lib/colours';
import { Modal, ColourDot, EmptyState } from '../components/UI';

// ── Colour Guide Modal ────────────────────────────────────────────────────────
const TYPE_BADGE = {
  Classic:       'bg-ink-100 dark:bg-ink-800 text-ink-600 dark:text-ink-300',
  Tonal:         'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400',
  Complementary: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
  Bold:          'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400',
};

function RatingBar({ rating }) {
  return (
    <div className="flex gap-0.5">
      {[...Array(5)].map((_, i) => (
        <div key={i} className={`h-1 rounded-full flex-1 ${i < rating ? '' : 'bg-ink-100 dark:bg-ink-800'}`}
          style={i < rating ? { background: 'var(--accent)' } : {}} />
      ))}
    </div>
  );
}

function ColourGuideModal({ open, onClose }) {
  const groups = {
    Classic:       COLOUR_PAIRS.filter(p => p.type === 'Classic'),
    Tonal:         COLOUR_PAIRS.filter(p => p.type === 'Tonal'),
    Complementary: COLOUR_PAIRS.filter(p => p.type === 'Complementary'),
    Bold:          COLOUR_PAIRS.filter(p => p.type === 'Bold'),
  };

  return (
    <Modal open={open} onClose={onClose} title="Colour Guide" wide>
      <div className="space-y-6 overflow-y-auto max-h-[70vh] pr-1">
        {Object.entries(groups).map(([type, pairs]) => (
          <section key={type}>
            <div className="flex items-center gap-2 mb-3">
              <h3 className="text-sm font-bold text-ink-700 dark:text-ink-300">{type}</h3>
              <div className="flex-1 h-px bg-ink-100 dark:bg-ink-800" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {pairs.map((p, i) => (
                <div key={i} className="card overflow-hidden">
                  <div className="flex h-12">
                    <div className="flex-1" style={{ background: p.a }} />
                    <div className="flex-1" style={{ background: p.b }} />
                  </div>
                  <div className="p-2.5">
                    <div className="flex items-start justify-between gap-1 mb-1">
                      <span className="text-[11px] font-bold text-ink-900 dark:text-ink-100 leading-tight">{p.an} + {p.bn}</span>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded flex-shrink-0 ${TYPE_BADGE[p.type]}`}>{p.type}</span>
                    </div>
                    <p className="text-[10px] text-ink-400 mb-1.5">{p.vibe}</p>
                    <RatingBar rating={p.rating} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}

        <section>
          <div className="flex items-center gap-2 mb-3">
            <h3 className="text-sm font-bold text-ink-700 dark:text-ink-300">Style Tips</h3>
            <div className="flex-1 h-px bg-ink-100 dark:bg-ink-800" />
          </div>
          <div className="space-y-2">
            {STYLE_TIPS.map((tip, i) => (
              <div key={i} className="flex gap-3 p-3 rounded-xl bg-craft-50 dark:bg-ink-800/50 border border-ink-100 dark:border-ink-800">
                <Info size={14} className="text-accent mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-ink-800 dark:text-ink-200 mb-0.5">{tip.title}</p>
                  <p className="text-[11px] text-ink-500 dark:text-ink-400 leading-relaxed">{tip.body}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </Modal>
  );
}

// ── Outfit Builder Modal ─────────────────────────────────────────────────────
function OutfitBuilderModal({ open, onClose }) {
  const { clothes, addOutfit } = useStore();
  const [name, setName] = useState('');
  const [selected, setSelected] = useState(new Set());

  const toggle = (id) => {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelected(next);
  };

  const save = async () => {
    if (!name.trim() || selected.size === 0) return;
    await addOutfit({ name: name.trim(), pieces: [...selected] });
    setName(''); setSelected(new Set()); onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Create outfit" wide>
      <div className="space-y-4">
        <div>
          <label className="text-xs font-semibold text-ink-500 dark:text-ink-400 uppercase tracking-wide mb-2 block">Outfit name</label>
          <input className="field" placeholder="e.g. Monday Blues" value={name} onChange={e => setName(e.target.value)} />
        </div>
        <div>
          <label className="text-xs font-semibold text-ink-500 dark:text-ink-400 uppercase tracking-wide mb-2 block">
            Select pieces · {selected.size} selected
          </label>
          {clothes.length === 0 ? (
            <p className="text-sm text-ink-400 py-8 text-center">Add clothes to your wardrobe first.</p>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 max-h-64 overflow-y-auto pr-1">
              {clothes.map(c => (
                <div key={c.id} onClick={() => toggle(c.id)}
                  className={`cloth-card cursor-pointer ${selected.has(c.id) ? 'selected' : ''}`}>
                  <div className="aspect-[3/4] bg-craft-50 dark:bg-ink-800 overflow-hidden">
                    {c.img
                      ? <img src={c.img} alt={c.name} className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center"><Shirt size={22} className="text-ink-300" /></div>}
                  </div>
                  <div className="p-2">
                    <div className="text-[11px] font-semibold text-ink-800 dark:text-ink-200 truncate">{c.name}</div>
                    <div className="text-[10px] text-ink-400 capitalize">{c.cat}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="flex gap-3 pt-2">
          <button className="btn-secondary flex-1" onClick={onClose}>Cancel</button>
          <button className="btn-primary flex-1" onClick={save} disabled={!name.trim() || selected.size === 0}>Save outfit</button>
        </div>
      </div>
    </Modal>
  );
}

// ── Mannequin SVG ─────────────────────────────────────────────────────────────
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

const LAYER_POS = {
  tops:        { top: '17%', left: '10%', width: '80%', zIndex: 10 },
  outerwear:   { top: '14%', left: '5%',  width: '90%', zIndex: 12 },
  dresses:     { top: '16%', left: '8%',  width: '84%', zIndex: 10 },
  bottoms:     { top: '51%', left: '15%', width: '70%', zIndex: 9  },
  footwear:    { top: '81%', left: '18%', width: '64%', zIndex: 11 },
  accessories: { top: '3%',  left: '27%', width: '46%', zIndex: 13 },
};

// ── Wardrobe tab list ─────────────────────────────────────────────────────────
function WardrobeList({ active, onToggle }) {
  const { clothes } = useStore();

  if (clothes.length === 0) {
    return (
      <EmptyState icon={Shirt} title="No clothes yet"
        desc="Add items to your wardrobe, then come back to try them on." />
    );
  }

  return (
    <div className="space-y-2 overflow-y-auto" style={{ maxHeight: 360 }}>
      {clothes.map(c => {
        const isOn = active.has(c.id);
        const col = PALETTE.find(p => p.hex === c.color);
        return (
          <button key={c.id} onClick={() => onToggle(c.id)}
            className={`w-full flex items-center gap-3 p-2.5 rounded-xl border text-left transition-all duration-200 ${
              isOn
                ? 'border-craft-400 bg-craft-50 dark:bg-craft-900/20'
                : 'border-ink-100 dark:border-ink-800 hover:border-craft-300 bg-white dark:bg-ink-900'
            }`}>
            <div className="w-11 h-[52px] rounded-lg overflow-hidden bg-craft-50 dark:bg-ink-800 flex-shrink-0 flex items-center justify-center border border-ink-100 dark:border-ink-700">
              {c.img
                ? <img src={c.img} alt={c.name} className="w-full h-full object-cover" />
                : <Shirt size={16} className="text-ink-300 dark:text-ink-600" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-ink-900 dark:text-ink-100 truncate">{c.name}</div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <ColourDot hex={c.color} size={9} />
                <span className="text-xs text-ink-400 dark:text-ink-500 capitalize">{col?.name || c.cat}</span>
              </div>
            </div>
            {/* Toggle indicator */}
            <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${
              isOn ? 'border-transparent' : 'border-ink-200 dark:border-ink-700'}`}
              style={isOn ? { background: 'var(--accent)' } : {}}>
              {isOn && (
                <svg viewBox="0 0 16 16" className="w-full h-full p-0.5">
                  <path d="M3 8l3.5 3.5L13 4" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                </svg>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}

// ── Outfits tab grid ──────────────────────────────────────────────────────────
function OutfitsGrid({ onLoadOutfit, onDelete }) {
  const { outfits, clothes, delOutfit } = useStore();

  if (outfits.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-center text-ink-400 dark:text-ink-500">
        <Sparkles size={28} strokeWidth={1.2} className="mb-3" />
        <p className="text-sm font-medium text-ink-600 dark:text-ink-400">No outfits yet</p>
        <p className="text-xs mt-1">Create a combo using the + button above</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2.5 overflow-y-auto" style={{ maxHeight: 360 }}>
      {outfits.map(o => {
        const pieces = o.pieces.map(id => clothes.find(c => c.id === id)).filter(Boolean);
        return (
          <div key={o.id} className="card overflow-hidden group cursor-pointer hover:shadow-craft-lg transition-all duration-200"
            onClick={() => onLoadOutfit(o.pieces)}>
            {/* Mini collage */}
            <div className="grid grid-cols-2 gap-0.5 aspect-square bg-craft-50 dark:bg-ink-800">
              {pieces.slice(0, 4).map((c, i) => (
                <div key={c.id} className="overflow-hidden bg-ink-100 dark:bg-ink-700 flex items-center justify-center">
                  {c.img
                    ? <img src={c.img} alt={c.name} className="w-full h-full object-cover" />
                    : <Shirt size={16} className="text-ink-300" />}
                </div>
              ))}
              {pieces.length < 4 && [...Array(4 - Math.max(pieces.length, 1))].map((_, i) => (
                <div key={`empty-${i}`} className="bg-craft-100 dark:bg-ink-800" />
              ))}
            </div>
            <div className="p-2.5 flex items-center justify-between gap-1">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-ink-900 dark:text-ink-100 truncate">{o.name}</div>
                <div className="text-[10px] text-ink-400">{pieces.length} piece{pieces.length !== 1 ? 's' : ''}</div>
              </div>
              <button
                onClick={e => { e.stopPropagation(); delOutfit(o.id); }}
                className="opacity-0 group-hover:opacity-100 w-6 h-6 flex-shrink-0 rounded-lg flex items-center justify-center text-ink-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all"
              >
                <Trash2 size={11} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Studio (Trial Room + Outfits merged) ──────────────────────────────────────
export default function Studio() {
  const { clothes } = useStore();
  const [activeItems, setActiveItems] = useState(new Set());
  const [tab, setTab] = useState('wardrobe'); // 'wardrobe' | 'outfits'
  const [colourGuideOpen, setColourGuideOpen] = useState(false);
  const [outfitBuilderOpen, setOutfitBuilderOpen] = useState(false);

  const toggleItem = (id) => {
    const next = new Set(activeItems);
    next.has(id) ? next.delete(id) : next.add(id);
    setActiveItems(next);
  };

  const loadOutfit = (pieceIds) => {
    setActiveItems(new Set(pieceIds));
    setTab('wardrobe'); // switch to wardrobe tab so user can fine-tune
  };

  const activePieces = [...activeItems].map(id => clothes.find(c => c.id === id)).filter(Boolean);

  return (
    <div className="space-y-4">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink-900 dark:text-ink-100">Studio</h2>
          <p className="text-xs text-ink-400 dark:text-ink-500 mt-0.5">Try on outfits · mix &amp; match</p>
        </div>
        <div className="flex gap-2">
          {activeItems.size > 0 && (
            <button className="btn-ghost text-xs gap-1.5" onClick={() => setActiveItems(new Set())}>
              <X size={13} /> Clear
            </button>
          )}
          <button className="btn-primary gap-1.5 px-4 py-2 text-xs" onClick={() => setOutfitBuilderOpen(true)}>
            <Plus size={14} /> New outfit
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[auto_1fr] gap-4 items-start">
        {/* ── Canvas (mannequin) ── */}
        <div className="card overflow-hidden" style={{ width: '100%', maxWidth: 300, margin: '0 auto' }}>
          {/* Toolbar inside canvas */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-ink-100 dark:border-ink-800">
            <span className="text-xs font-semibold text-ink-500 dark:text-ink-400">
              {activeItems.size === 0 ? 'Select items to wear' : `${activeItems.size} on`}
            </span>
            <button
              onClick={() => setColourGuideOpen(true)}
              className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg hover:bg-craft-50 dark:hover:bg-ink-800 transition-colors"
              style={{ color: 'var(--accent)' }}
              title="Colour Guide"
            >
              <Palette size={14} />
              <span className="hidden sm:inline">Colours</span>
            </button>
          </div>

          {/* Mannequin with layers */}
          <div className="relative flex items-center justify-center bg-gradient-to-b from-craft-50 to-white dark:from-ink-900 dark:to-ink-950 py-6 px-4"
            style={{ minHeight: 340 }}>
            <div className="relative" style={{ width: 160, height: 340 }}>
              <Mannequin />
              {activePieces.map(c => {
                const pos = LAYER_POS[c.cat] || LAYER_POS.tops;
                return c.img ? (
                  <img key={c.id} src={c.img} alt={c.name}
                    className="absolute object-contain pointer-events-none"
                    style={{ top: pos.top, left: pos.left, width: pos.width, zIndex: pos.zIndex, opacity: 0.92, mixBlendMode: 'multiply', borderRadius: 6 }}
                  />
                ) : null;
              })}
            </div>
          </div>
        </div>

        {/* ── Selector panel ── */}
        <div className="card overflow-hidden">
          {/* Tab toggle */}
          <div className="flex border-b border-ink-100 dark:border-ink-800">
            {[
              { id: 'wardrobe', label: 'Wardrobe', Icon: Shirt },
              { id: 'outfits',  label: 'Outfits',  Icon: Sparkles },
            ].map(({ id, label, Icon }) => (
              <button key={id} onClick={() => setTab(id)}
                className={`flex-1 flex items-center justify-center gap-2 py-3 text-xs font-semibold border-b-2 transition-all duration-200 ${
                  tab === id
                    ? 'border-current'
                    : 'border-transparent text-ink-400 dark:text-ink-500 hover:text-ink-700 dark:hover:text-ink-300'
                }`}
                style={tab === id ? { color: 'var(--accent)', borderColor: 'var(--accent)' } : {}}>
                <Icon size={14} />
                {label}
              </button>
            ))}
          </div>

          <div className="p-3">
            {tab === 'wardrobe' && (
              <WardrobeList active={activeItems} onToggle={toggleItem} />
            )}
            {tab === 'outfits' && (
              <OutfitsGrid onLoadOutfit={loadOutfit} />
            )}
          </div>
        </div>
      </div>

      <ColourGuideModal open={colourGuideOpen} onClose={() => setColourGuideOpen(false)} />
      <OutfitBuilderModal open={outfitBuilderOpen} onClose={() => setOutfitBuilderOpen(false)} />
    </div>
  );
}
