import { useEffect, useRef } from 'react';
import { X, CheckCircle2, AlertCircle } from 'lucide-react';
import { PALETTE } from '../lib/colours';

// ── Modal ──────────────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, wide }) {
  const ref = useRef();
  useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', handler); document.body.style.overflow = ''; };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div
        ref={ref}
        className={`modal-panel ${wide ? 'sm:max-w-2xl' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display text-xl font-semibold text-ink-900 dark:text-ink-100">{title}</h2>
          <button className="btn-icon" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ── Toast ──────────────────────────────────────────────────────────────────
export function Toast({ toast }) {
  if (!toast) return null;
  const isError = toast.type === 'error';
  return (
    <div
      key={toast.id}
      className={`
        fixed bottom-6 left-1/2 -translate-x-1/2 z-[60]
        flex items-center gap-3 px-5 py-3 rounded-2xl shadow-craft-xl
        text-sm font-semibold animate-slide-up
        ${isError ? 'bg-red-500 text-white' : 'bg-ink-900 dark:bg-ink-100 text-white dark:text-ink-900'}
      `}
    >
      {isError ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
      {toast.msg}
    </div>
  );
}

// ── ColourPicker ───────────────────────────────────────────────────────────
export function ColourPicker({ value, onChange }) {
  return (
    <div className="grid grid-cols-8 gap-2 mt-1">
      {PALETTE.map((c) => (
        <button
          key={c.hex}
          type="button"
          title={c.name}
          onClick={() => onChange(c.hex)}
          className={`w-8 h-8 rounded-full border-2 transition-all duration-150 ${
            value === c.hex
              ? 'border-ink-800 dark:border-ink-200 scale-110 shadow-md'
              : 'border-transparent hover:scale-105'
          } ${c.hex === '#ffffff' ? 'border-ink-200' : ''}`}
          style={{ background: c.hex }}
          aria-label={c.name}
          aria-pressed={value === c.hex}
        />
      ))}
    </div>
  );
}

// ── ColourDot ──────────────────────────────────────────────────────────────
export function ColourDot({ hex, size = 14 }) {
  return (
    <span
      className="inline-block rounded-full border border-black/10"
      style={{ width: size, height: size, background: hex, flexShrink: 0 }}
    />
  );
}

// ── EmptyState ─────────────────────────────────────────────────────────────
export function EmptyState({ icon: Icon, title, desc, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center px-6">
      <div className="w-16 h-16 rounded-2xl bg-craft-100 dark:bg-craft-900/30 flex items-center justify-center mb-5 text-craft-500">
        <Icon size={28} />
      </div>
      <h3 className="font-display text-lg font-semibold text-ink-800 dark:text-ink-200 mb-2">{title}</h3>
      <p className="text-sm text-ink-500 dark:text-ink-400 max-w-xs mb-6">{desc}</p>
      {action}
    </div>
  );
}

// ── SectionHeader ──────────────────────────────────────────────────────────
export function SectionHeader({ title, action }) {
  return (
    <div className="flex items-center justify-between mb-5">
      <h2 className="font-display text-xl font-semibold text-ink-900 dark:text-ink-100">{title}</h2>
      {action}
    </div>
  );
}

// ── StatCard ───────────────────────────────────────────────────────────────
export function StatCard({ label, value, icon: Icon }) {
  return (
    <div className="card p-4 flex items-center gap-4">
      <div className="w-10 h-10 rounded-xl bg-accent-soft flex items-center justify-center text-accent">
        <Icon size={18} />
      </div>
      <div>
        <div className="text-2xl font-display font-bold text-ink-900 dark:text-ink-100">{value}</div>
        <div className="text-xs text-ink-500 dark:text-ink-400 font-medium">{label}</div>
      </div>
    </div>
  );
}

// ── ImageUploadBox ─────────────────────────────────────────────────────────
export function ImageUploadBox({ value, onChange, label = 'Tap to add photo' }) {
  const inputRef = useRef();
  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => onChange(ev.target.result);
    reader.readAsDataURL(file);
    e.target.value = '';
  };
  return (
    <div
      className="w-full h-44 rounded-xl border-2 border-dashed border-ink-200 dark:border-ink-700
                 hover:border-craft-400 transition-colors duration-200 cursor-pointer overflow-hidden
                 bg-ink-50 dark:bg-ink-800 flex items-center justify-center relative"
      onClick={() => inputRef.current?.click()}
    >
      {value ? (
        <>
          <img src={value} alt="preview" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/30 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
            <span className="text-white text-sm font-semibold">Change photo</span>
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center gap-2 text-ink-400">
          <div className="w-10 h-10 rounded-xl bg-ink-100 dark:bg-ink-700 flex items-center justify-center">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/>
              <circle cx="12" cy="13" r="4"/>
            </svg>
          </div>
          <span className="text-xs font-medium">{label}</span>
        </div>
      )}
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
    </div>
  );
}
