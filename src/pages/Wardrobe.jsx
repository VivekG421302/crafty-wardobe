import { useState } from 'react';
import { Shirt, Trash2, LayoutGrid } from 'lucide-react';
import { useStore } from '../store/useStore';
import { CATEGORIES, PALETTE } from '../lib/colours';
import { Modal, ColourPicker, ColourDot, EmptyState, SectionHeader, ImageUploadBox } from '../components/UI';

function ClothCard({ item, onDelete }) {
  const colour = PALETTE.find(c => c.hex === item.color);
  return (
    <div className="cloth-card group animate-slide-up">
      {/* Image */}
      <div className="relative aspect-[3/4] bg-craft-50 dark:bg-ink-800 overflow-hidden">
        {item.img
          ? <img src={item.img} alt={item.name} className="w-full h-full object-cover" />
          : (
            <div className="w-full h-full flex items-center justify-center">
              <Shirt size={40} className="text-ink-300 dark:text-ink-600" />
            </div>
          )
        }
        {/* Category badge */}
        <div className="absolute top-2 left-2">
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white/90 dark:bg-ink-900/90 text-ink-700 dark:text-ink-300 border border-ink-100 dark:border-ink-700">
            {item.cat}
          </span>
        </div>
        {/* Delete overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center">
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
            className="opacity-0 group-hover:opacity-100 transition-opacity duration-200
                       w-9 h-9 rounded-full bg-white dark:bg-ink-900 shadow-lg
                       flex items-center justify-center text-red-500 hover:bg-red-500 hover:text-white"
            aria-label={`Delete ${item.name}`}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
      {/* Info */}
      <div className="p-3">
        <div className="font-semibold text-sm text-ink-900 dark:text-ink-100 truncate">{item.name}</div>
        <div className="flex items-center gap-1.5 mt-1">
          <ColourDot hex={item.color} />
          <span className="text-xs text-ink-400 dark:text-ink-500">{colour?.name || 'Custom'}</span>
        </div>
        {item.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {item.tags.slice(0, 2).map(t => (
              <span key={t} className="text-[10px] font-medium px-1.5 py-0.5 rounded-md
                                        bg-ink-100 dark:bg-ink-800 text-ink-500 dark:text-ink-400">
                {t}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function AddClothModal({ open, onClose, prefillImg }) {
  const { addCloth } = useStore();
  const [form, setForm] = useState({ name: '', cat: 'tops', color: '#1a1a1a', tags: '', img: prefillImg || null });

  // Sync prefillImg
  useState(() => { setForm(f => ({ ...f, img: prefillImg || null })); }, [prefillImg]);

  const handleSave = async () => {
    if (!form.name.trim()) return;
    await addCloth({
      name: form.name.trim(),
      cat: form.cat,
      color: form.color,
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
      img: form.img,
    });
    setForm({ name: '', cat: 'tops', color: '#1a1a1a', tags: '', img: null });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Add to wardrobe">
      <div className="space-y-4">
        <div>
          <label className="text-xs font-semibold text-ink-500 dark:text-ink-400 uppercase tracking-wide mb-2 block">Photo</label>
          <ImageUploadBox value={form.img} onChange={(v) => setForm(f => ({ ...f, img: v }))} />
        </div>
        <div>
          <label className="text-xs font-semibold text-ink-500 dark:text-ink-400 uppercase tracking-wide mb-2 block">Name</label>
          <input
            className="field"
            placeholder="e.g. White linen shirt"
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            onKeyDown={e => e.key === 'Enter' && handleSave()}
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-ink-500 dark:text-ink-400 uppercase tracking-wide mb-2 block">Category</label>
          <select className="field" value={form.cat} onChange={e => setForm(f => ({ ...f, cat: e.target.value }))}>
            {CATEGORIES.filter(c => c.id !== 'all').map(c => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold text-ink-500 dark:text-ink-400 uppercase tracking-wide mb-2 block">Colour</label>
          <ColourPicker value={form.color} onChange={(v) => setForm(f => ({ ...f, color: v }))} />
        </div>
        <div>
          <label className="text-xs font-semibold text-ink-500 dark:text-ink-400 uppercase tracking-wide mb-2 block">Tags</label>
          <input
            className="field"
            placeholder="casual, summer, favourite"
            value={form.tags}
            onChange={e => setForm(f => ({ ...f, tags: e.target.value }))}
          />
        </div>
        <div className="flex gap-3 pt-2">
          <button className="btn-secondary flex-1" onClick={onClose}>Cancel</button>
          <button className="btn-primary flex-1" onClick={handleSave} disabled={!form.name.trim()}>Save item</button>
        </div>
      </div>
    </Modal>
  );
}

export default function Wardrobe({ addModalOpen, setAddModalOpen, prefillImg, setPrefillImg }) {
  const { clothes, delCloth } = useStore();
  const [filter, setFilter] = useState('all');

  const filtered = filter === 'all' ? clothes : clothes.filter(c => c.cat === filter);

  return (
    <div className="space-y-5">
      <SectionHeader
        title="My Wardrobe"
        action={<span className="text-sm text-ink-400 dark:text-ink-500">{clothes.length} items</span>}
      />

      {/* Category filter */}
      <div className="flex gap-2 flex-wrap">
        {CATEGORIES.map(c => (
          <button
            key={c.id}
            onClick={() => setFilter(c.id)}
            className={`chip ${filter === c.id ? 'chip-active' : 'chip-idle'}`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {clothes.length === 0 ? (
        <EmptyState
          icon={LayoutGrid}
          title="Your wardrobe is empty"
          desc="Add your first clothing item using the button above or capture it with the camera."
          action={<button className="btn-primary" onClick={() => setAddModalOpen(true)}>Add first item</button>}
        />
      ) : filtered.length === 0 ? (
        <p className="text-sm text-ink-400 dark:text-ink-500 py-12 text-center">No items in this category.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filtered.map(item => (
            <ClothCard key={item.id} item={item} onDelete={delCloth} />
          ))}
        </div>
      )}

      <AddClothModal
        open={addModalOpen}
        onClose={() => { setAddModalOpen(false); setPrefillImg(null); }}
        prefillImg={prefillImg}
      />
    </div>
  );
}
