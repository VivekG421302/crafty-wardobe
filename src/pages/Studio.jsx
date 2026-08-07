import { useState } from 'react';
import { Shirt, Sparkles, Palette, X, Plus, Trash2, Info } from 'lucide-react';
import { useStore } from '../store/useStore';
import { COLOUR_PAIRS, STYLE_TIPS, PALETTE } from '../lib/colours';
import { Modal, ColourDot, EmptyState } from '../components/UI';

// ─────────────────────────────────────────────────────────────────────────────
// ZONE MAP — every wardrobe category maps to one of 3 body zones
// ─────────────────────────────────────────────────────────────────────────────
const ZONE = {
  tops:        'top',
  outerwear:   'top',
  dresses:     'top',     // dresses also fill bottom zone via special handling
  bottoms:     'bottom',
  footwear:    'footwear',
  accessories: 'top',     // scarves/hats sit near torso/head area
};

const ZONE_LABEL = { top: 'Top', bottom: 'Bottom', footwear: 'Footwear' };
const ZONE_ORDER = ['bottom', 'top', 'footwear'];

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
    Classic:       COLOUR_PAIRS.filter(p => p.type === 'Classic'),
    Tonal:         COLOUR_PAIRS.filter(p => p.type === 'Tonal'),
    Complementary: COLOUR_PAIRS.filter(p => p.type === 'Complementary'),
    Bold:          COLOUR_PAIRS.filter(p => p.type === 'Bold'),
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
                <Info size={13} className="mt-0.5 flex-shrink-0" style={{ color: 'var(--accent)' }} />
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
          <label className="text-xs font-semibold text-ink-500 uppercase tracking-wide mb-2 block">
            Select pieces · {selected.size} selected
          </label>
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
                      <div className="text-[9px] text-ink-400 capitalize">{ZONE_LABEL[ZONE[c.cat]] || c.cat}</div>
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
// MANNEQUIN WITH 3-ZONE CLOTHING SYSTEM
//
// ViewBox: 0 0 240 520
// Zones:
//   TOP      — y: 90 → 280  (neck to hip, includes arms to elbow)
//   BOTTOM   — y: 270 → 480 (hip to ankle)
//   FOOTWEAR — y: 470 → 510 (feet only)
//
// Only ONE item per zone renders — highest priority wins (last selected).
// ─────────────────────────────────────────────────────────────────────────────

const W = 240;
const H = 520;

// Neutral warm skin
const SK  = '#f0d9c0';   // base skin
const SKS = '#d9b899';   // shadow
const SKD = '#c49878';   // dark crease
const STR = '#c4a882';   // stroke

function MannequinSVG({ topItem, bottomItem, footItem }) {
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      xmlns="http://www.w3.org/2000/svg"
      xmlnsXlink="http://www.w3.org/1999/xlink"
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <defs>
        {/* TOP zone: shoulder-width torso from neck (y=90) down to hip (y=280)
            includes arm stumps so sleeves look natural */}
        <clipPath id="sz-top">
          <path d="
            M 72,90 L 48,96 L 20,104 L 8,122 L 6,210
            L 6,250 L 20,254 L 20,282
            L 220,282 L 220,254 L 234,250
            L 234,210 L 232,122 L 220,104
            L 192,96 L 168,90
            C 155,85 130,83 120,83
            C 110,83 85,85 72,90 Z
          " />
        </clipPath>

        {/* BOTTOM zone: from hip (y=268) to just above feet (y=474) */}
        <clipPath id="sz-bottom">
          <path d="
            M 20,268 L 20,284 L 30,298
            L 30,298 Q 80,312 120,310 Q 160,312 210,298
            L 210,284 L 220,268 Z
            M 30,298 L 28,474 L 108,474 L 112,298 Z
            M 210,298 L 212,474 L 132,474 L 128,298 Z
          " />
        </clipPath>

        {/* Simpler bottom zone as single unified path */}
        <clipPath id="sz-bottom">
          <polygon points="
            18,264  222,264
            218,284  208,300
            130,310  128,474
            112,474  110,310
            32,300   22,284
          " />
        </clipPath>

        {/* FOOTWEAR zone: two feet */}
        <clipPath id="sz-footwear">
          <path d="M 22,474 L 20,498 Q 18,508 28,510 L 108,510 Q 116,508 114,498 L 112,474 Z" />
          <path d="M 218,474 L 220,498 Q 222,508 212,510 L 132,510 Q 124,508 126,498 L 128,474 Z" />
        </clipPath>
      </defs>

      {/* ── BODY GEOMETRY ── */}

      {/* HEAD */}
      <ellipse cx="120" cy="44" rx="34" ry="38" fill={SK} stroke={STR} strokeWidth="1.2" />
      {/* Hair */}
      <path d="M 88,34 Q 90,6 120,8 Q 150,6 152,34 Q 145,14 120,13 Q 95,14 88,34 Z" fill="#2e1f14" />
      {/* Left ear */}
      <ellipse cx="86" cy="48" rx="5" ry="7" fill={SK} stroke={STR} strokeWidth="1" />
      {/* Right ear */}
      <ellipse cx="154" cy="48" rx="5" ry="7" fill={SK} stroke={STR} strokeWidth="1" />
      {/* Eyes */}
      <ellipse cx="109" cy="40" rx="4" ry="4.5" fill="#4a3222" />
      <ellipse cx="131" cy="40" rx="4" ry="4.5" fill="#4a3222" />
      <ellipse cx="108" cy="39" rx="1.5" ry="1.5" fill="white" opacity="0.7" />
      <ellipse cx="130" cy="39" rx="1.5" ry="1.5" fill="white" opacity="0.7" />
      {/* Eyebrows */}
      <path d="M 104,34 Q 109,31 114,33" stroke="#2e1f14" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      <path d="M 126,33 Q 131,31 136,34" stroke="#2e1f14" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      {/* Nose */}
      <path d="M 118,46 Q 120,52 122,46" stroke={SKD} strokeWidth="1.1" fill="none" />
      {/* Lips */}
      <path d="M 113,56 Q 120,61 127,56" stroke={SKD} strokeWidth="1.3" fill="none" strokeLinecap="round" />
      <path d="M 113,56 Q 120,53 127,56" stroke={SKD} strokeWidth="0.8" fill="none" strokeLinecap="round" />

      {/* NECK */}
      <path d="M 107,80 L 105,95 L 135,95 L 133,80 Q 127,84 120,84 Q 113,84 107,80 Z"
        fill={SK} stroke={STR} strokeWidth="1" />

      {/* TORSO */}
      <path d="M 72,90 L 48,97 L 22,105 L 12,124 L 12,282 L 228,282 L 228,124 L 218,105 L 192,97 L 168,90
               C 155,84 138,82 120,82 C 102,82 85,84 72,90 Z"
        fill={SK} stroke={STR} strokeWidth="1.2" />
      {/* Collarbone */}
      <path d="M 105,95 Q 112,100 120,98 Q 128,100 135,95" stroke={SKS} strokeWidth="0.9" fill="none" opacity="0.7" />
      {/* Waist indent */}
      <path d="M 18,220 Q 70,232 120,230 Q 170,232 222,220" stroke={SKS} strokeWidth="0.8" fill="none" opacity="0.35" />

      {/* LEFT UPPER ARM */}
      <path d="M 48,97 L 20,105 L 8,124 L 6,185 Q 5,200 16,202 L 26,200 L 24,162 L 36,130 L 50,110 Z"
        fill={SK} stroke={STR} strokeWidth="1" />
      {/* LEFT FOREARM */}
      <path d="M 6,185 L 4,250 Q 3,264 15,266 L 26,264 L 26,200 L 16,202 Z"
        fill={SK} stroke={STR} strokeWidth="1" />
      {/* LEFT HAND */}
      <ellipse cx="14" cy="270" rx="11" ry="13" fill={SK} stroke={STR} strokeWidth="0.9" />

      {/* RIGHT UPPER ARM */}
      <path d="M 192,97 L 220,105 L 232,124 L 234,185 Q 235,200 224,202 L 214,200 L 216,162 L 204,130 L 190,110 Z"
        fill={SK} stroke={STR} strokeWidth="1" />
      {/* RIGHT FOREARM */}
      <path d="M 234,185 L 236,250 Q 237,264 225,266 L 214,264 L 214,200 L 224,202 Z"
        fill={SK} stroke={STR} strokeWidth="1" />
      {/* RIGHT HAND */}
      <ellipse cx="226" cy="270" rx="11" ry="13" fill={SK} stroke={STR} strokeWidth="0.9" />

      {/* HIPS */}
      <path d="M 12,274 L 14,292 L 30,304 L 210,304 L 226,292 L 228,274 Z"
        fill={SK} stroke={STR} strokeWidth="1" />

      {/* LEFT THIGH */}
      <path d="M 30,304 L 28,390 Q 27,406 42,408 L 68,408 Q 82,406 82,390 L 110,308
               C 88,316 50,314 30,304 Z"
        fill={SK} stroke={STR} strokeWidth="1" />
      {/* LEFT SHIN */}
      <path d="M 28,390 L 30,474 L 82,474 L 80,390 Q 80,406 42,408 Q 27,406 28,390 Z"
        fill={SK} stroke={STR} strokeWidth="1" />
      {/* LEFT FOOT */}
      <path d="M 28,474 L 24,498 Q 22,506 32,508 L 90,508 Q 98,506 96,498 L 82,474 Z"
        fill={SK} stroke={STR} strokeWidth="1" />

      {/* RIGHT THIGH */}
      <path d="M 210,304 L 212,390 Q 213,406 198,408 L 172,408 Q 158,406 158,390 L 130,308
               C 152,316 190,314 210,304 Z"
        fill={SK} stroke={STR} strokeWidth="1" />
      {/* RIGHT SHIN */}
      <path d="M 212,390 L 210,474 L 158,474 L 160,390 Q 160,406 198,408 Q 213,406 212,390 Z"
        fill={SK} stroke={STR} strokeWidth="1" />
      {/* RIGHT FOOT */}
      <path d="M 212,474 L 216,498 Q 218,506 208,508 L 150,508 Q 142,506 144,498 L 158,474 Z"
        fill={SK} stroke={STR} strokeWidth="1" />

      {/* STAND */}
      <rect x="96" y="508" width="48" height="8" rx="4" fill={SKS} />
      <rect x="80" y="514" width="80" height="6" rx="3" fill="#b8a882" />

      {/* ── CLOTHING (rendered last, over body, clipped to zones) ── */}

      {/* BOTTOM — rendered first (under top) */}
      {bottomItem?.img && (
        <image
          href={bottomItem.img}
          x="14" y="264" width="212" height="214"
          preserveAspectRatio="xMidYMin meet"
          clipPath="url(#sz-bottom)"
        />
      )}

      {/* TOP — rendered over bottom */}
      {topItem?.img && (
        <image
          href={topItem.img}
          x="4" y="80" width="232" height="210"
          preserveAspectRatio="xMidYMin meet"
          clipPath="url(#sz-top)"
        />
      )}

      {/* FOOTWEAR — rendered last (over legs) */}
      {footItem?.img && (
        <image
          href={footItem.img}
          x="18" y="470" width="204" height="44"
          preserveAspectRatio="xMidYMid meet"
          clipPath="url(#sz-footwear)"
        />
      )}
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// WARDROBE LIST — grouped by zone, one item active per zone
// ─────────────────────────────────────────────────────────────────────────────
function WardrobeList({ active, onToggle }) {
  const { clothes } = useStore();

  if (clothes.length === 0) {
    return (
      <EmptyState icon={Shirt} title="No clothes yet"
        desc="Add items to your wardrobe, then come back to try them on." />
    );
  }

  // Group by zone
  const grouped = { top: [], bottom: [], footwear: [] };
  clothes.forEach(c => {
    const z = ZONE[c.cat] || 'top';
    grouped[z].push(c);
  });

  const zoneColors = {
    top:      'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-900/40',
    bottom:   'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 border-amber-100 dark:border-amber-900/40',
    footwear: 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 border-green-100 dark:border-green-900/40',
  };

  return (
    <div className="space-y-4 overflow-y-auto" style={{ maxHeight: 420 }}>
      {ZONE_ORDER.filter(z => grouped[z].length > 0).map(zone => (
        <div key={zone}>
          {/* Zone header */}
          <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border mb-2 ${zoneColors[zone]}`}>
            {ZONE_LABEL[zone]}
          </div>

          <div className="space-y-1">
            {grouped[zone].map(c => {
              const isOn = active.has(c.id);
              const col = PALETTE.find(p => p.hex === c.color);
              return (
                <button key={c.id} onClick={() => onToggle(c.id, zone)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl border text-left transition-all duration-150 ${
                    isOn
                      ? 'border-craft-400 bg-craft-50 dark:bg-craft-900/20'
                      : 'border-ink-100 dark:border-ink-800 hover:border-craft-200 bg-white dark:bg-ink-900'
                  }`}>
                  <div className="w-10 h-12 rounded-lg overflow-hidden bg-craft-50 dark:bg-ink-800 flex-shrink-0 border border-ink-100 dark:border-ink-700 flex items-center justify-center">
                    {c.img
                      ? <img src={c.img} alt={c.name} className="w-full h-full object-cover" />
                      : <Shirt size={14} className="text-ink-300 dark:text-ink-600" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-ink-900 dark:text-ink-100 truncate">{c.name}</div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="inline-block rounded-full border border-black/10"
                        style={{ width: 8, height: 8, background: c.color, flexShrink: 0 }} />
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
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// OUTFITS GRID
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
    <div className="grid grid-cols-2 gap-2 overflow-y-auto" style={{ maxHeight: 420 }}>
      {outfits.map(o => {
        const pieces = o.pieces.map(id => clothes.find(c => c.id === id)).filter(Boolean);
        const cells = [...pieces.slice(0, 4)];
        while (cells.length < 4) cells.push(null);
        return (
          <div key={o.id}
            className="card overflow-hidden group cursor-pointer hover:shadow-craft-lg transition-all duration-200"
            onClick={() => onLoadOutfit(o.pieces)}>
            <div className="grid grid-cols-2 gap-px aspect-square bg-ink-100 dark:bg-ink-700 overflow-hidden">
              {cells.map((c, i) => (
                <div key={i} className="bg-craft-50 dark:bg-ink-900 overflow-hidden flex items-center justify-center">
                  {c?.img
                    ? <img src={c.img} alt={c?.name} className="w-full h-full object-cover" />
                    : <Shirt size={13} className="text-ink-200 dark:text-ink-700" />}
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

  // One active item per zone
  const [activeByZone, setActiveByZone] = useState({ top: null, bottom: null, footwear: null });
  const [tab, setTab] = useState('wardrobe');
  const [colourGuideOpen, setColourGuideOpen] = useState(false);
  const [outfitBuilderOpen, setOutfitBuilderOpen] = useState(false);

  // Toggle: selecting an item in the same zone deselects the previous one
  const toggleItem = (id, zone) => {
    const resolvedZone = zone || ZONE[clothes.find(c => c.id === id)?.cat] || 'top';
    setActiveByZone(prev => ({
      ...prev,
      [resolvedZone]: prev[resolvedZone] === id ? null : id,
    }));
  };

  // Convert zone→id map to a Set of active IDs (for the list view)
  const activeSet = new Set(Object.values(activeByZone).filter(Boolean));

  const clearAll = () => setActiveByZone({ top: null, bottom: null, footwear: null });

  // Resolve items to clothing objects
  const getItem = (zone) => {
    const id = activeByZone[zone];
    return id ? clothes.find(c => c.id === id) || null : null;
  };

  const loadOutfit = (pieceIds) => {
    const next = { top: null, bottom: null, footwear: null };
    pieceIds.forEach(id => {
      const c = clothes.find(x => x.id === id);
      if (!c) return;
      const z = ZONE[c.cat] || 'top';
      // Last wins per zone
      next[z] = id;
    });
    setActiveByZone(next);
    setTab('wardrobe');
  };

  const hasAny = Object.values(activeByZone).some(Boolean);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink-900 dark:text-ink-100">Studio</h2>
          <p className="text-xs text-ink-400 dark:text-ink-500 mt-0.5">Try on · mix &amp; match</p>
        </div>
        <div className="flex gap-2">
          {hasAny && (
            <button className="btn-ghost text-xs gap-1" onClick={clearAll}>
              <X size={12} /> Clear
            </button>
          )}
          <button className="btn-primary gap-1.5 px-4 py-2 text-xs" onClick={() => setOutfitBuilderOpen(true)}>
            <Plus size={14} /> New outfit
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[260px_1fr] gap-4 items-start">

        {/* ── Mannequin canvas ── */}
        <div className="card overflow-hidden">
          {/* Toolbar */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-ink-100 dark:border-ink-800">
            <div className="flex gap-2">
              {ZONE_ORDER.map(z => {
                const item = getItem(z);
                return (
                  <div key={z} className="flex items-center gap-1">
                    <div className={`w-2 h-2 rounded-full ${item ? '' : 'bg-ink-200 dark:bg-ink-700'}`}
                      style={item ? { background: 'var(--accent)' } : {}} />
                    <span className="text-[10px] font-semibold text-ink-400 dark:text-ink-500">{ZONE_LABEL[z]}</span>
                  </div>
                );
              })}
            </div>
            <button
              onClick={() => setColourGuideOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors hover:bg-craft-50 dark:hover:bg-ink-800"
              style={{ color: 'var(--accent)' }}
            >
              <Palette size={13} /> Colours
            </button>
          </div>

          {/* Mannequin */}
          <div className="bg-gradient-to-b from-craft-50 to-white dark:from-ink-900 dark:to-ink-950 px-6 py-4"
            style={{ minHeight: 380 }}>
            <MannequinSVG
              topItem={getItem('top')}
              bottomItem={getItem('bottom')}
              footItem={getItem('footwear')}
            />
          </div>

          {/* Active items summary */}
          {hasAny && (
            <div className="px-4 py-2.5 border-t border-ink-100 dark:border-ink-800 flex flex-wrap gap-1.5">
              {ZONE_ORDER.map(z => {
                const item = getItem(z);
                if (!item) return null;
                return (
                  <span key={z} className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-full bg-ink-100 dark:bg-ink-800 text-ink-600 dark:text-ink-400">
                    {item.name}
                    <button onClick={() => toggleItem(item.id, z)} className="hover:text-red-500">
                      <X size={9} />
                    </button>
                  </span>
                );
              })}
            </div>
          )}
        </div>

        {/* ── Selector panel ── */}
        <div className="card overflow-hidden">
          <div className="flex border-b border-ink-100 dark:border-ink-800">
            {[
              { id: 'wardrobe', label: 'Wardrobe', Icon: Shirt },
              { id: 'outfits',  label: 'Outfits',  Icon: Sparkles },
            ].map(({ id, label, Icon }) => (
              <button key={id} onClick={() => setTab(id)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-semibold border-b-2 transition-all ${
                  tab === id ? '' : 'border-transparent text-ink-400 dark:text-ink-500 hover:text-ink-700 dark:hover:text-ink-300'
                }`}
                style={tab === id ? { color: 'var(--accent)', borderColor: 'var(--accent)' } : {}}>
                <Icon size={13} />{label}
              </button>
            ))}
          </div>
          <div className="p-3">
            {tab === 'wardrobe'
              ? <WardrobeList active={activeSet} onToggle={toggleItem} />
              : <OutfitsGrid onLoadOutfit={loadOutfit} />
            }
          </div>
        </div>
      </div>

      <ColourGuideModal open={colourGuideOpen} onClose={() => setColourGuideOpen(false)} />
      <OutfitBuilderModal open={outfitBuilderOpen} onClose={() => setOutfitBuilderOpen(false)} />
    </div>
  );
}
