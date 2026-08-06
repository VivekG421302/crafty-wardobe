import { useState } from 'react';
import { ShoppingBag, Gem, HardHat, Wind, AlignCenter, Glasses, Watch, Footprints, Sparkles, Trash2, Plus } from 'lucide-react';
import { useStore } from '../store/useStore';
import { ACC_TYPES } from '../lib/colours';
import { Modal, ColourPicker, ColourDot, EmptyState, SectionHeader } from '../components/UI';

const ICONS = { ShoppingBag, Gem, HardHat, Wind, AlignCenter, Glasses, Watch, Footprints, Sparkles };

function AccIcon({ name, size = 20 }) {
  const Icon = ICONS[name] || Sparkles;
  return <Icon size={size} />;
}

function AccCard({ acc, onDelete }) {
  const type = ACC_TYPES.find(t => t.id === acc.type);
  return (
    <div className="card p-4 flex items-center gap-3 group animate-slide-up hover:shadow-craft-lg transition-all duration-200">
      <div className="w-11 h-11 rounded-xl bg-craft-50 dark:bg-ink-800 flex items-center justify-center text-craft-600 dark:text-craft-400 flex-shrink-0">
        <AccIcon name={type?.icon || 'Sparkles'} size={20} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-semibold text-sm text-ink-900 dark:text-ink-100 truncate">{acc.name}</div>
        <div className="flex items-center gap-1.5 mt-0.5">
          <ColourDot hex={acc.color} size={10} />
          <span className="text-xs text-ink-400 dark:text-ink-500">{type?.label || acc.type}</span>
        </div>
        {acc.notes && <p className="text-xs text-ink-400 dark:text-ink-500 mt-1 truncate">{acc.notes}</p>}
      </div>
      <button
        onClick={() => onDelete(acc.id)}
        className="opacity-0 group-hover:opacity-100 w-8 h-8 rounded-lg flex items-center justify-center text-ink-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all"
        aria-label="Delete accessory"
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
}

function AddAccModal({ open, onClose }) {
  const { addAcc } = useStore();
  const [form, setForm] = useState({ name: '', type: 'bags', color: '#1a1a1a', notes: '' });

  const save = async () => {
    if (!form.name.trim()) return;
    await addAcc({ name: form.name.trim(), type: form.type, color: form.color, notes: form.notes.trim() });
    setForm({ name: '', type: 'bags', color: '#1a1a1a', notes: '' });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Add accessory">
      <div className="space-y-4">
        <div>
          <label className="text-xs font-semibold text-ink-500 dark:text-ink-400 uppercase tracking-wide mb-2 block">Name</label>
          <input className="field" placeholder="e.g. Silver chain necklace" value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
        </div>
        <div>
          <label className="text-xs font-semibold text-ink-500 dark:text-ink-400 uppercase tracking-wide mb-2 block">Type</label>
          <div className="grid grid-cols-3 gap-2">
            {ACC_TYPES.map(t => (
              <button
                key={t.id}
                onClick={() => setForm(f => ({ ...f, type: t.id }))}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-xs font-semibold transition-all ${
                  form.type === t.id
                    ? 'border-craft-400 bg-accent-soft text-craft-700 dark:text-craft-300'
                    : 'border-ink-200 dark:border-ink-700 text-ink-500 hover:border-craft-300'
                }`}
              >
                <AccIcon name={t.icon} size={18} />
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold text-ink-500 dark:text-ink-400 uppercase tracking-wide mb-2 block">Colour</label>
          <ColourPicker value={form.color} onChange={v => setForm(f => ({ ...f, color: v }))} />
        </div>
        <div>
          <label className="text-xs font-semibold text-ink-500 dark:text-ink-400 uppercase tracking-wide mb-2 block">Notes</label>
          <input className="field" placeholder="Pairs well with evening wear" value={form.notes}
            onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
        </div>
        <div className="flex gap-3 pt-2">
          <button className="btn-secondary flex-1" onClick={onClose}>Cancel</button>
          <button className="btn-primary flex-1" onClick={save} disabled={!form.name.trim()}>Save</button>
        </div>
      </div>
    </Modal>
  );
}

export default function Accessories() {
  const { accessories, delAcc } = useStore();
  const [modal, setModal] = useState(false);

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Accessories"
        action={
          <button className="btn-primary gap-2 px-4 py-2 text-xs" onClick={() => setModal(true)}>
            <Plus size={14} /> Add
          </button>
        }
      />

      {accessories.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="No accessories"
          desc="Track your bags, jewellery, hats, sunglasses and more."
          action={<button className="btn-primary" onClick={() => setModal(true)}><Plus size={14} /> Add first accessory</button>}
        />
      ) : (
        <>
          {/* Count by type */}
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
            {ACC_TYPES.map(t => {
              const count = accessories.filter(a => a.type === t.id).length;
              if (count === 0) return null;
              return (
                <div key={t.id} className="card p-3 text-center">
                  <div className="w-8 h-8 rounded-lg bg-craft-50 dark:bg-ink-800 flex items-center justify-center text-craft-600 dark:text-craft-400 mx-auto mb-2">
                    <AccIcon name={t.icon} size={16} />
                  </div>
                  <div className="text-lg font-display font-bold text-ink-900 dark:text-ink-100">{count}</div>
                  <div className="text-[10px] text-ink-400 dark:text-ink-500">{t.label}</div>
                </div>
              );
            })}
          </div>

          {/* List */}
          <div className="space-y-2">
            {accessories.map(a => <AccCard key={a.id} acc={a} onDelete={delAcc} />)}
          </div>
        </>
      )}

      <AddAccModal open={modal} onClose={() => setModal(false)} />
    </div>
  );
}
