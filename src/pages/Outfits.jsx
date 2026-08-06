import { useState } from 'react';
import { Sparkles, Trash2, Plus, Shirt } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Modal, EmptyState, SectionHeader, ColourDot } from '../components/UI';
import { PALETTE } from '../lib/colours';

function OutfitCard({ outfit, clothes, onDelete }) {
  const pieces = outfit.pieces.map(id => clothes.find(c => c.id === id)).filter(Boolean);
  return (
    <div className="card p-4 animate-slide-up">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <h3 className="font-semibold text-ink-900 dark:text-ink-100">{outfit.name}</h3>
          <p className="text-xs text-ink-400 dark:text-ink-500 mt-0.5">{pieces.length} piece{pieces.length !== 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={() => onDelete(outfit.id)}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-ink-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
          aria-label="Delete outfit"
        >
          <Trash2 size={14} />
        </button>
      </div>

      {/* Piece thumbnails */}
      <div className="flex gap-2 flex-wrap">
        {pieces.map(c => {
          const col = PALETTE.find(p => p.hex === c.color);
          return (
            <div key={c.id} className="flex flex-col items-center gap-1">
              <div className="w-14 h-[70px] rounded-xl overflow-hidden bg-craft-50 dark:bg-ink-800 border border-ink-100 dark:border-ink-700 flex items-center justify-center">
                {c.img
                  ? <img src={c.img} alt={c.name} className="w-full h-full object-cover" />
                  : <Shirt size={22} className="text-ink-300 dark:text-ink-600" />
                }
              </div>
              <div className="flex items-center gap-1">
                <ColourDot hex={c.color} size={8} />
                <span className="text-[10px] text-ink-400 dark:text-ink-500 max-w-[52px] truncate">{c.name}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-1.5 mt-3">
        {pieces.map(c => (
          <span
            key={c.id}
            className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-ink-100 dark:bg-ink-800 text-ink-600 dark:text-ink-400"
          >
            {c.cat}
          </span>
        ))}
      </div>
    </div>
  );
}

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
    setName('');
    setSelected(new Set());
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Create outfit" wide>
      <div className="space-y-4">
        <div>
          <label className="text-xs font-semibold text-ink-500 dark:text-ink-400 uppercase tracking-wide mb-2 block">
            Outfit name
          </label>
          <input
            className="field"
            placeholder="e.g. Monday Blues"
            value={name}
            onChange={e => setName(e.target.value)}
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-ink-500 dark:text-ink-400 uppercase tracking-wide mb-2 block">
            Select pieces ({selected.size} selected)
          </label>
          {clothes.length === 0 ? (
            <p className="text-sm text-ink-400 py-8 text-center">Add clothes to your wardrobe first.</p>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 max-h-72 overflow-y-auto pr-1">
              {clothes.map(c => (
                <div
                  key={c.id}
                  onClick={() => toggle(c.id)}
                  className={`cloth-card cursor-pointer ${selected.has(c.id) ? 'selected' : ''}`}
                >
                  <div className="aspect-[3/4] bg-craft-50 dark:bg-ink-800 overflow-hidden">
                    {c.img
                      ? <img src={c.img} alt={c.name} className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center"><Shirt size={28} className="text-ink-300" /></div>
                    }
                  </div>
                  <div className="p-2">
                    <div className="text-[11px] font-semibold text-ink-800 dark:text-ink-200 truncate">{c.name}</div>
                    <div className="text-[10px] text-ink-400 dark:text-ink-500 capitalize">{c.cat}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-3 pt-2">
          <button className="btn-secondary flex-1" onClick={onClose}>Cancel</button>
          <button
            className="btn-primary flex-1"
            onClick={save}
            disabled={!name.trim() || selected.size === 0}
          >
            Save outfit
          </button>
        </div>
      </div>
    </Modal>
  );
}

export default function Outfits() {
  const { clothes, outfits, delOutfit } = useStore();
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Outfit Combos"
        action={
          <button className="btn-primary gap-2 px-4 py-2 text-xs" onClick={() => setModalOpen(true)}>
            <Plus size={14} /> Create combo
          </button>
        }
      />

      {outfits.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No outfits yet"
          desc="Combine pieces from your wardrobe into outfit combos you can revisit anytime."
          action={
            <button className="btn-primary" onClick={() => setModalOpen(true)}>
              <Plus size={14} /> Create first outfit
            </button>
          }
        />
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {outfits.map(o => (
            <OutfitCard key={o.id} outfit={o} clothes={clothes} onDelete={delOutfit} />
          ))}
        </div>
      )}

      <OutfitBuilderModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
