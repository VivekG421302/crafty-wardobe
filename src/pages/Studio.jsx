import { useState } from 'react';
import { Shirt, Sparkles, Palette, X, Plus, Trash2, Info } from 'lucide-react';
import { useStore } from '../store/useStore';
import { COLOUR_PAIRS, STYLE_TIPS, PALETTE } from '../lib/colours';
import { Modal, ColourDot, EmptyState } from '../components/UI';

// ─────────────────────────────────────────────────────────────────────────────
// COLOUR GUIDE MODAL
// ─────────────────────────────────────────────────────────────────────────────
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
    Classic: COLOUR_PAIRS.filter(p => p.type === 'Classic'),
    Tonal: COLOUR_PAIRS.filter(p => p.type === 'Tonal'),
    Complementary: COLOUR_PAIRS.filter(p => p.type === 'Complementary'),
    Bold: COLOUR_PAIRS.filter(p => p.type === 'Bold'),
  };
  return (
    <Modal open={open} onClose={onClose} title="Colour Guide" wide>
      <div className="space-y-5 overflow-y-auto max-h-[72vh] pr-1">
        {Object.entries(groups).map(([type, pairs]) => (
          <section key={type}>
            <div className="flex items-center gap-2 mb-2.5">
              <h3 className="text-xs font-bold text-ink-500 dark:text-ink-400 uppercase tracking-wider">{type}</h3>
              <div className="flex-1 h-px bg-ink-100 dark:bg-ink-800" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {pairs.map((p, i) => (
                <div key={i} className="card overflow-hidden">
                  <div className="flex h-10">
                    <div className="flex-1" style={{ background: p.a }} />
                    <div className="flex-1" style={{ background: p.b }} />
                  </div>
                  <div className="p-2">
                    <div className="flex items-start justify-between gap-1 mb-1">
                      <span className="text-[10px] font-bold text-ink-900 dark:text-ink-100 leading-tight">{p.an} + {p.bn}</span>
                      <span className={`text-[9px] font-bold px-1 py-0.5 rounded flex-shrink-0 ${TYPE_BADGE[p.type]}`}>{p.type}</span>
                    </div>
                    <p className="text-[10px] text-ink-400 mb-1">{p.vibe}</p>
                    <RatingBar rating={p.rating} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
        <section>
          <div className="flex items-center gap-2 mb-2.5">
            <h3 className="text-xs font-bold text-ink-500 dark:text-ink-400 uppercase tracking-wider">Style Tips</h3>
            <div className="flex-1 h-px bg-ink-100 dark:bg-ink-800" />
          </div>
          <div className="space-y-2">
            {STYLE_TIPS.map((tip, i) => (
              <div key={i} className="flex gap-3 p-3 rounded-xl bg-craft-50 dark:bg-ink-800/50 border border-ink-100 dark:border-ink-800">
                <Info size={13} className="text-accent mt-0.5 flex-shrink-0" style={{ color: 'var(--accent)' }} />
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

// ─────────────────────────────────────────────────────────────────────────────
// OUTFIT BUILDER MODAL
// ─────────────────────────────────────────────────────────────────────────────
function OutfitBuilderModal({ open, onClose }) {
  const { clothes, addOutfit } = useStore();
  const [name, setName] = useState('');
  const [selected, setSelected] = useState(new Set());
  const toggle = (id) => { const n = new Set(selected); n.has(id) ? n.delete(id) : n.add(id); setSelected(n); };
  const save = async () => {
    if (!name.trim() || selected.size === 0) return;
    await addOutfit({ name: name.trim(), pieces: [...selected] });
    setName(''); setSelected(new Set()); onClose();
  };
  return (
    <Modal open={open} onClose={onClose} title="Create outfit" wide>
      <div className="space-y-4">
        <div>
          <label className="text-xs font-semibold text-ink-500 uppercase tracking-wide mb-2 block">Outfit name</label>
          <input className="field" placeholder="e.g. Monday Blues" value={name} onChange={e => setName(e.target.value)} />
        </div>
        <div>
          <label className="text-xs font-semibold text-ink-500 uppercase tracking-wide mb-2 block">Select pieces · {selected.size} selected</label>
          {clothes.length === 0
            ? <p className="text-sm text-ink-400 py-8 text-center">Add clothes to your wardrobe first.</p>
            : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-60 overflow-y-auto pr-1">
                {clothes.map(c => (
                  <div key={c.id} onClick={() => toggle(c.id)}
                    className={`cloth-card cursor-pointer ${selected.has(c.id) ? 'selected' : ''}`}>
                    <div className="aspect-[3/4] bg-craft-50 dark:bg-ink-800 overflow-hidden">
                      {c.img
                        ? <img src={c.img} alt={c.name} className="w-full h-full object-cover" />
                        : <div className="w-full h-full flex items-center justify-center"><Shirt size={20} className="text-ink-300" /></div>}
                    </div>
                    <div className="p-1.5">
                      <div className="text-[10px] font-semibold text-ink-800 dark:text-ink-200 truncate">{c.name}</div>
                      <div className="text-[9px] text-ink-400 capitalize">{c.cat}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
        </div>
        <div className="flex gap-3 pt-1">
          <button className="btn-secondary flex-1" onClick={onClose}>Cancel</button>
          <button className="btn-primary flex-1" onClick={save} disabled={!name.trim() || selected.size === 0}>Save outfit</button>
        </div>
      </div>
    </Modal>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DRESSING ROOM — SVG-based mannequin with proper clipped clothing zones
//
// Strategy:
//  • One SVG viewBox="0 0 300 600" — all measurements are in these units
//  • Mannequin drawn as filled paths with skin tone + subtle shading
//  • Each clothing category has a <clipPath> matching that body region
//  • Clothing images rendered as <image> inside the SVG, clipped to the region
//  • This completely solves overlap — clothes are bounded by body geometry
//  • Categories rendered in z-order: bottoms → tops → outerwear → dresses → footwear → accessories
// ─────────────────────────────────────────────────────────────────────────────

// Body geometry constants (in SVG units, viewBox 300×600)
const VB_W = 300;
const VB_H = 600;

// Skin/body colors
const SKIN   = '#e8d5c0';
const SKIN_S = '#d4b896'; // shadow
const SKIN_D = '#c8a882'; // dark
const BODY_S = '#d0bba0'; // body stroke

// All mannequin paths + clip regions defined as SVG coordinate data
// Head center: (150, 58), r≈42
// Neck: x[130,170] y[98,125]
// Shoulders: y≈130, left x≈60, right x≈240
// Torso: y[125,295]
// Hips: y[280,320], left x≈75, right x≈225
// Upper leg split: y≈320, each leg x≈[75,148] and [152,225]
// Knees: y≈430
// Ankles: y≈560, foot y[560,585]

function MannequinWithClothing({ activePieces }) {
  // Sort pieces by render order
  const ORDER = ['bottoms', 'dresses', 'tops', 'outerwear', 'footwear', 'accessories'];
  const sorted = [...activePieces].sort((a, b) => ORDER.indexOf(a.cat) - ORDER.indexOf(b.cat));

  return (
    <svg
      viewBox={`0 0 ${VB_W} ${VB_H}`}
      xmlns="http://www.w3.org/2000/svg"
      xmlnsXlink="http://www.w3.org/1999/xlink"
      style={{ width: '100%', height: '100%' }}
    >
      <defs>
        {/* ── Clip paths for each clothing zone ── */}

        {/* TOPS clip: covers torso + upper arms region */}
        <clipPath id="clip-tops">
          <path d="
            M 88,125 L 60,132 L 28,138 L 18,155 L 18,260 L 35,265
            L 35,300 L 265,300 L 265,265 L 282,260
            L 282,155 L 272,138 L 240,132 L 212,125
            C 200,120 185,116 150,116
            C 115,116 100,120 88,125 Z
          " />
        </clipPath>

        {/* OUTERWEAR clip: same as tops but slightly wider/longer */}
        <clipPath id="clip-outerwear">
          <path d="
            M 82,122 L 50,128 L 14,136 L 6,155 L 6,268 L 28,273
            L 28,308 L 272,308 L 272,273 L 294,268
            L 294,155 L 286,136 L 250,128 L 218,122
            C 205,116 185,112 150,112
            C 115,112 95,116 82,122 Z
          " />
        </clipPath>

        {/* BOTTOMS clip: hip to ankle */}
        <clipPath id="clip-bottoms">
          <path d="
            M 38,285 L 35,300 L 35,320
            L 35,320 C 35,320 70,340 148,340
            L 148,340 L 148,570
            L 108,570 L 78,570 L 65,570 L 60,585 L 240,585 L 235,570
            L 222,570 L 192,570 L 152,570
            L 152,340 C 230,340 265,320 265,320
            L 265,300 L 262,285 Z
          " />
        </clipPath>

        {/* DRESSES clip: torso to ankle (combines tops + bottoms) */}
        <clipPath id="clip-dresses">
          <path d="
            M 88,125 L 60,132 L 28,138 L 18,155 L 18,268 L 35,273
            L 35,320 C 35,320 70,340 148,340
            L 148,570 L 60,570 L 58,585
            L 242,585 L 240,570 L 152,570
            L 152,340 C 230,340 265,320 265,320
            L 265,273 L 282,268 L 282,155 L 272,138
            L 240,132 L 212,125
            C 200,120 185,116 150,116
            C 115,116 100,120 88,125 Z
          " />
        </clipPath>

        {/* FOOTWEAR clip: foot area only */}
        <clipPath id="clip-footwear">
          <rect x="40" y="548" width="100" height="42" rx="6" />
          <rect x="160" y="548" width="100" height="42" rx="6" />
        </clipPath>

        {/* ACCESSORIES clip: head + neck + shoulder zone */}
        <clipPath id="clip-accessories">
          <ellipse cx="150" cy="58" rx="58" ry="62" />
          <rect x="110" y="98" width="80" height="55" rx="4" />
          <rect x="60" y="112" width="180" height="30" rx="4" />
        </clipPath>
      </defs>

      {/* ── Background ── */}
      <rect width={VB_W} height={VB_H} fill="none" />

      {/* ── HEAD ── */}
      {/* Head shadow */}
      <ellipse cx="153" cy="61" rx="42" ry="45" fill={SKIN_D} opacity="0.3" />
      {/* Head */}
      <ellipse cx="150" cy="58" rx="42" ry="44" fill={SKIN} stroke={BODY_S} strokeWidth="1.5" />
      {/* Face detail — subtle eyes, nose */}
      <ellipse cx="138" cy="52" rx="5" ry="6" fill={SKIN_D} opacity="0.4" />
      <ellipse cx="162" cy="52" rx="5" ry="6" fill={SKIN_D} opacity="0.4" />
      <ellipse cx="138" cy="50" rx="3" ry="3.5" fill="#6b4c38" opacity="0.7" />
      <ellipse cx="162" cy="50" rx="3" ry="3.5" fill="#6b4c38" opacity="0.7" />
      {/* nose */}
      <path d="M 148,56 Q 150,62 152,56" stroke={SKIN_D} strokeWidth="1.2" fill="none" />
      {/* lips */}
      <path d="M 143,68 Q 150,73 157,68" stroke={SKIN_D} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {/* Hair */}
      <path d="M 108,42 Q 110,10 150,12 Q 190,10 192,42 Q 185,20 150,18 Q 115,20 108,42 Z" fill="#3d2b1f" />
      {/* ear */}
      <ellipse cx="108" cy="60" rx="6" ry="9" fill={SKIN} stroke={BODY_S} strokeWidth="1" />
      <ellipse cx="192" cy="60" rx="6" ry="9" fill={SKIN} stroke={BODY_S} strokeWidth="1" />

      {/* ── NECK ── */}
      <path d="M 133,98 L 130,126 L 170,126 L 167,98 Q 160,102 150,102 Q 140,102 133,98 Z" fill={SKIN} stroke={BODY_S} strokeWidth="1" />

      {/* ── TORSO ── */}
      {/* Shadow behind torso */}
      <path d="M 90,127 L 60,134 L 30,142 L 22,160 L 22,292 L 278,292 L 278,160 L 270,142 L 240,134 L 210,127 C 195,120 170,118 150,118 C 130,118 105,120 90,127 Z"
        fill={SKIN_D} opacity="0.25" transform="translate(3,3)" />
      {/* Torso body */}
      <path d="M 88,126 L 58,133 L 28,140 L 20,158 L 20,290 L 280,290 L 280,158 L 272,140 L 242,133 L 212,126 C 197,119 175,117 150,117 C 125,117 103,119 88,126 Z"
        fill={SKIN} stroke={BODY_S} strokeWidth="1.5" />
      {/* Collarbone hint */}
      <path d="M 130,126 Q 140,132 150,130 Q 160,132 170,126" stroke={SKIN_D} strokeWidth="1" fill="none" opacity="0.6" />
      {/* Chest shading */}
      <ellipse cx="118" cy="175" rx="20" ry="16" fill={SKIN_D} opacity="0.12" />
      <ellipse cx="182" cy="175" rx="20" ry="16" fill={SKIN_D} opacity="0.12" />
      {/* Waist hint */}
      <path d="M 30,240 Q 90,252 150,250 Q 210,252 270,240" stroke={SKIN_D} strokeWidth="1" fill="none" opacity="0.3" />

      {/* ── LEFT ARM ── */}
      <path d="M 58,133 L 22,140 L 10,162 L 8,230 Q 6,248 18,250 L 30,248 L 30,210 L 38,175 L 52,148 Z"
        fill={SKIN} stroke={BODY_S} strokeWidth="1.2" />
      {/* Left forearm */}
      <path d="M 8,230 L 6,300 Q 5,318 18,320 L 30,318 L 30,248 L 18,250 Z"
        fill={SKIN} stroke={BODY_S} strokeWidth="1.2" />
      {/* Left hand */}
      <ellipse cx="17" cy="325" rx="13" ry="16" fill={SKIN} stroke={BODY_S} strokeWidth="1" />

      {/* ── RIGHT ARM ── */}
      <path d="M 242,133 L 278,140 L 290,162 L 292,230 Q 294,248 282,250 L 270,248 L 270,210 L 262,175 L 248,148 Z"
        fill={SKIN} stroke={BODY_S} strokeWidth="1.2" />
      {/* Right forearm */}
      <path d="M 292,230 L 294,300 Q 295,318 282,320 L 270,318 L 270,248 L 282,250 Z"
        fill={SKIN} stroke={BODY_S} strokeWidth="1.2" />
      {/* Right hand */}
      <ellipse cx="283" cy="325" rx="13" ry="16" fill={SKIN} stroke={BODY_S} strokeWidth="1" />

      {/* ── HIPS ── */}
      <path d="M 20,282 L 22,300 L 38,318 L 262,318 L 278,300 L 280,282 Z"
        fill={SKIN} stroke={BODY_S} strokeWidth="1.2" />

      {/* ── LEFT LEG ── */}
      {/* Upper left leg */}
      <path d="M 38,318 L 38,440 Q 38,460 58,462 L 90,462 Q 108,460 110,440 L 148,325 C 120,334 65,330 38,318 Z"
        fill={SKIN} stroke={BODY_S} strokeWidth="1.2" />
      {/* Left shin */}
      <path d="M 38,440 L 40,548 L 110,548 L 108,440 Q 108,460 58,462 Q 38,460 38,440 Z"
        fill={SKIN} stroke={BODY_S} strokeWidth="1.2" />
      {/* Left foot */}
      <path d="M 38,548 L 34,575 Q 32,582 42,583 L 115,583 Q 122,582 120,575 L 110,548 Z"
        fill={SKIN} stroke={BODY_S} strokeWidth="1.2" />

      {/* ── RIGHT LEG ── */}
      {/* Upper right leg */}
      <path d="M 262,318 L 262,440 Q 262,460 242,462 L 210,462 Q 192,460 190,440 L 152,325 C 180,334 235,330 262,318 Z"
        fill={SKIN} stroke={BODY_S} strokeWidth="1.2" />
      {/* Right shin */}
      <path d="M 262,440 L 260,548 L 190,548 L 192,440 Q 192,460 242,462 Q 262,460 262,440 Z"
        fill={SKIN} stroke={BODY_S} strokeWidth="1.2" />
      {/* Right foot */}
      <path d="M 262,548 L 266,575 Q 268,582 258,583 L 185,583 Q 178,582 180,575 L 190,548 Z"
        fill={SKIN} stroke={BODY_S} strokeWidth="1.2" />

      {/* ── CLOTHING LAYERS (rendered over body, clipped to regions) ── */}
      {sorted.map(c => {
        if (!c.img) return null;
        const clipId = `clip-${c.cat}`;

        // Image bounds per category (x, y, width, height inside viewBox)
        const bounds = {
          tops:        { x: 10,  y: 112, w: 280, h: 200 },
          outerwear:   { x: 0,   y: 108, w: 300, h: 210 },
          dresses:     { x: 10,  y: 112, w: 280, h: 480 },
          bottoms:     { x: 30,  y: 280, w: 240, h: 315 },
          footwear:    { x: 30,  y: 540, w: 240, h: 55  },
          accessories: { x: 80,  y: 0,   w: 140, h: 160 },
        };
        const b = bounds[c.cat] || bounds.tops;

        return (
          <image
            key={c.id}
            href={c.img}
            x={b.x} y={b.y} width={b.w} height={b.h}
            preserveAspectRatio="xMidYMid meet"
            clipPath={`url(#${clipId})`}
            style={{ imageRendering: 'auto' }}
          />
        );
      })}

      {/* ── STAND BASE ── */}
      <rect x="120" y="583" width="60" height="10" rx="5" fill={BODY_S} />
      <rect x="100" y="590" width="100" height="8" rx="4" fill="#b8a88a" />
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// WARDROBE LIST TAB
// ─────────────────────────────────────────────────────────────────────────────
function WardrobeList({ active, onToggle }) {
  const { clothes } = useStore();
  if (clothes.length === 0) {
    return <EmptyState icon={Shirt} title="No clothes yet" desc="Add items to your wardrobe, then come back to try them on." />;
  }
  return (
    <div className="space-y-1.5 overflow-y-auto" style={{ maxHeight: 380 }}>
      {clothes.map(c => {
        const isOn = active.has(c.id);
        const col = PALETTE.find(p => p.hex === c.color);
        return (
          <button key={c.id} onClick={() => onToggle(c.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border text-left transition-all duration-150 ${
              isOn
                ? 'border-craft-400 bg-craft-50 dark:bg-craft-900/20'
                : 'border-ink-100 dark:border-ink-800 hover:border-craft-200 bg-white dark:bg-ink-900'
            }`}>
            <div className="w-10 h-12 rounded-lg overflow-hidden bg-craft-50 dark:bg-ink-800 flex-shrink-0 border border-ink-100 dark:border-ink-700 flex items-center justify-center">
              {c.img
                ? <img src={c.img} alt={c.name} className="w-full h-full object-cover" />
                : <Shirt size={15} className="text-ink-300 dark:text-ink-600" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-ink-900 dark:text-ink-100 truncate">{c.name}</div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="inline-block rounded-full border border-black/10 flex-shrink-0"
                  style={{ width: 8, height: 8, background: c.color }} />
                <span className="text-xs text-ink-400 dark:text-ink-500 capitalize">{col?.name || c.cat}</span>
              </div>
            </div>
            <div className="w-4 h-4 rounded-full flex-shrink-0 flex items-center justify-center border-2 transition-all"
              style={isOn
                ? { background: 'var(--accent)', borderColor: 'var(--accent)' }
                : { background: 'transparent', borderColor: '#d0c8c0' }}>
              {isOn && (
                <svg viewBox="0 0 10 10" style={{ width: 10, height: 10 }}>
                  <path d="M1.5 5l2.5 2.5L8.5 2.5" stroke="white" strokeWidth="1.8" strokeLinecap="round" fill="none" />
                </svg>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// OUTFITS GRID TAB
// ─────────────────────────────────────────────────────────────────────────────
function OutfitsGrid({ onLoadOutfit }) {
  const { outfits, clothes, delOutfit } = useStore();
  if (outfits.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-center">
        <Sparkles size={26} strokeWidth={1.2} className="mb-2 text-ink-300" />
        <p className="text-sm font-medium text-ink-500">No outfits yet</p>
        <p className="text-xs text-ink-400 mt-1">Create a combo using the + button above</p>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-2 overflow-y-auto" style={{ maxHeight: 380 }}>
      {outfits.map(o => {
        const pieces = o.pieces.map(id => clothes.find(c => c.id === id)).filter(Boolean);
        // Ensure we always have exactly 4 cells
        const cells = [...pieces.slice(0, 4)];
        while (cells.length < 4) cells.push(null);
        return (
          <div key={o.id}
            className="card overflow-hidden group cursor-pointer hover:shadow-craft-lg transition-all duration-200"
            onClick={() => onLoadOutfit(o.pieces)}>
            <div className="grid grid-cols-2 gap-px aspect-square bg-ink-100 dark:bg-ink-800 overflow-hidden">
              {cells.map((c, i) => (
                <div key={i} className="bg-craft-50 dark:bg-ink-900 overflow-hidden flex items-center justify-center">
                  {c?.img
                    ? <img src={c.img} alt={c?.name} className="w-full h-full object-cover" />
                    : <Shirt size={14} className="text-ink-200 dark:text-ink-700" />}
                </div>
              ))}
            </div>
            <div className="p-2 flex items-center justify-between gap-1">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-ink-900 dark:text-ink-100 truncate">{o.name}</div>
                <div className="text-[10px] text-ink-400">{pieces.length} piece{pieces.length !== 1 ? 's' : ''}</div>
              </div>
              <button
                onClick={e => { e.stopPropagation(); delOutfit(o.id); }}
                className="opacity-0 group-hover:opacity-100 w-6 h-6 rounded-lg flex items-center justify-center text-ink-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all flex-shrink-0"
              >
                <Trash2 size={10} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STUDIO PAGE
// ─────────────────────────────────────────────────────────────────────────────
export default function Studio() {
  const { clothes } = useStore();
  const [activeItems, setActiveItems] = useState(new Set());
  const [tab, setTab] = useState('wardrobe');
  const [colourGuideOpen, setColourGuideOpen] = useState(false);
  const [outfitBuilderOpen, setOutfitBuilderOpen] = useState(false);

  const toggleItem = (id) => {
    const next = new Set(activeItems);
    next.has(id) ? next.delete(id) : next.add(id);
    setActiveItems(next);
  };

  const loadOutfit = (pieceIds) => {
    setActiveItems(new Set(pieceIds));
    setTab('wardrobe');
  };

  const activePieces = [...activeItems].map(id => clothes.find(c => c.id === id)).filter(Boolean);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink-900 dark:text-ink-100">Studio</h2>
          <p className="text-xs text-ink-400 dark:text-ink-500 mt-0.5">Try on outfits · mix &amp; match</p>
        </div>
        <div className="flex gap-2">
          {activeItems.size > 0 && (
            <button className="btn-ghost text-xs gap-1.5" onClick={() => setActiveItems(new Set())}>
              <X size={12} /> Clear
            </button>
          )}
          <button className="btn-primary gap-1.5 px-4 py-2 text-xs" onClick={() => setOutfitBuilderOpen(true)}>
            <Plus size={14} /> New outfit
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[280px_1fr] gap-4 items-start">

        {/* ── Mannequin canvas ── */}
        <div className="card overflow-hidden">
          {/* Canvas toolbar */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-ink-100 dark:border-ink-800">
            <span className="text-xs font-medium text-ink-500 dark:text-ink-400">
              {activeItems.size === 0 ? 'Select items →' : `${activeItems.size} item${activeItems.size !== 1 ? 's' : ''} on`}
            </span>
            <button
              onClick={() => setColourGuideOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors hover:bg-craft-50 dark:hover:bg-ink-800"
              style={{ color: 'var(--accent)' }}
            >
              <Palette size={13} />
              <span>Colours</span>
            </button>
          </div>

          {/* Mannequin */}
          <div
            className="bg-gradient-to-b from-craft-50 via-white to-craft-50 dark:from-ink-900 dark:via-ink-950 dark:to-ink-900"
            style={{ padding: '16px 24px', minHeight: 420 }}
          >
            <MannequinWithClothing activePieces={activePieces} />
          </div>
        </div>

        {/* ── Selector panel ── */}
        <div className="card overflow-hidden">
          {/* Tab bar */}
          <div className="flex border-b border-ink-100 dark:border-ink-800">
            {[
              { id: 'wardrobe', label: 'Wardrobe', Icon: Shirt },
              { id: 'outfits',  label: 'Outfits',  Icon: Sparkles },
            ].map(({ id, label, Icon }) => (
              <button key={id} onClick={() => setTab(id)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-semibold border-b-2 transition-all duration-200 ${
                  tab === id ? '' : 'border-transparent text-ink-400 dark:text-ink-500 hover:text-ink-700 dark:hover:text-ink-300'
                }`}
                style={tab === id ? { color: 'var(--accent)', borderColor: 'var(--accent)' } : {}}>
                <Icon size={13} />{label}
              </button>
            ))}
          </div>

          <div className="p-3">
            {tab === 'wardrobe' ? (
              <WardrobeList active={activeItems} onToggle={toggleItem} />
            ) : (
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
