import { useState, useRef, useEffect, useCallback } from 'react';
import { Shirt, Trash2, LayoutGrid, Camera, Upload, RotateCcw, X, Check, Square } from 'lucide-react';
import { useStore } from '../store/useStore';
import { CATEGORIES, PALETTE, TRACE_SHAPES } from '../lib/colours';
import { Modal, ColourPicker, ColourDot, EmptyState, SectionHeader, ImageUploadBox } from '../components/UI';

// ── Trace drawing ────────────────────────────────────────────────────────────
function drawTrace(ctx, shape, w, h) {
  ctx.clearRect(0, 0, w, h);
  if (!shape || shape === 'none') return;

  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || 'hsl(28,72%,46%)';
  ctx.save();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.setLineDash([8, 6]);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = accent;
  ctx.shadowBlur = 8;

  const cx = w / 2;

  if (shape === 'tshirt') {
    // clean proportional t-shirt
    const T = h * 0.1, B = h * 0.88;
    const bodyW = w * 0.42;
    const neckW = w * 0.12, neckH = h * 0.06;
    const sleeveW = w * 0.48, sleeveH = h * 0.18, sleeveDepth = h * 0.08;

    ctx.beginPath();
    // left collar -> left shoulder -> left sleeve tip -> left sleeve inner -> left body -> bottom -> right body -> right sleeve inner -> right sleeve tip -> right shoulder -> right collar -> neck curve
    ctx.moveTo(cx - neckW, T);
    ctx.lineTo(cx - sleeveW, T + sleeveH);
    ctx.lineTo(cx - sleeveW + w * 0.06, T + sleeveH + sleeveDepth);
    ctx.lineTo(cx - bodyW, T + sleeveH + sleeveDepth * 0.4);
    ctx.lineTo(cx - bodyW, B);
    ctx.lineTo(cx + bodyW, B);
    ctx.lineTo(cx + bodyW, T + sleeveH + sleeveDepth * 0.4);
    ctx.lineTo(cx + sleeveW - w * 0.06, T + sleeveH + sleeveDepth);
    ctx.lineTo(cx + sleeveW, T + sleeveH);
    ctx.lineTo(cx + neckW, T);
    // neck curve
    ctx.bezierCurveTo(cx + neckW * 0.6, T + neckH, cx - neckW * 0.6, T + neckH, cx - neckW, T);
    ctx.stroke();

  } else if (shape === 'hoodie') {
    const T = h * 0.08, B = h * 0.9;
    const bodyW = w * 0.43;
    const neckW = w * 0.1, neckH = h * 0.04;
    const sleeveW = w * 0.5, sleeveH = h * 0.2, sleeveDepth = h * 0.1;
    const hoodW = w * 0.16, hoodH = h * 0.2;

    ctx.beginPath();
    ctx.moveTo(cx - neckW, T);
    ctx.lineTo(cx - sleeveW, T + sleeveH);
    ctx.lineTo(cx - sleeveW + w * 0.05, T + sleeveH + sleeveDepth);
    ctx.lineTo(cx - bodyW, T + sleeveH + sleeveDepth * 0.3);
    ctx.lineTo(cx - bodyW, B);
    ctx.lineTo(cx + bodyW, B);
    ctx.lineTo(cx + bodyW, T + sleeveH + sleeveDepth * 0.3);
    ctx.lineTo(cx + sleeveW - w * 0.05, T + sleeveH + sleeveDepth);
    ctx.lineTo(cx + sleeveW, T + sleeveH);
    ctx.lineTo(cx + neckW, T);
    ctx.bezierCurveTo(cx + neckW * 0.5, T + neckH, cx - neckW * 0.5, T + neckH, cx - neckW, T);
    ctx.stroke();

    // hood
    ctx.beginPath();
    ctx.moveTo(cx - neckW, T + neckH);
    ctx.bezierCurveTo(cx - hoodW * 1.4, T + neckH, cx - hoodW * 1.5, T - hoodH, cx, T - hoodH * 0.5);
    ctx.bezierCurveTo(cx + hoodW * 1.5, T - hoodH, cx + hoodW * 1.4, T + neckH, cx + neckW, T + neckH);
    ctx.stroke();

  } else if (shape === 'pants') {
    const T = h * 0.05, waistH = h * 0.08, B = h * 0.95;
    const waistW = w * 0.38, hipW = w * 0.4, legW = w * 0.17;
    const legSplit = T + waistH + (B - T - waistH) * 0.42;

    ctx.beginPath();
    ctx.moveTo(cx - waistW, T);
    ctx.lineTo(cx - hipW, T + waistH);
    ctx.lineTo(cx - legW, legSplit);
    ctx.lineTo(cx - legW, B);
    ctx.lineTo(cx + legW, B);
    ctx.lineTo(cx + legW, legSplit);
    ctx.lineTo(cx + hipW, T + waistH);
    ctx.lineTo(cx + waistW, T);
    ctx.lineTo(cx - waistW, T);
    ctx.stroke();
    // crotch curve
    ctx.beginPath();
    ctx.moveTo(cx - legW, legSplit);
    ctx.bezierCurveTo(cx - legW * 0.3, legSplit - h * 0.04, cx + legW * 0.3, legSplit - h * 0.04, cx + legW, legSplit);
    ctx.stroke();

  } else if (shape === 'dress') {
    const T = h * 0.04, B = h * 0.96;
    const neckW = w * 0.1, shoulderW = w * 0.36;
    const waistW = w * 0.28, hemW = w * 0.46;
    const waistY = T + (B - T) * 0.38;

    ctx.beginPath();
    ctx.moveTo(cx - neckW, T);
    ctx.lineTo(cx - shoulderW, T + h * 0.06);
    ctx.lineTo(cx - waistW, waistY);
    ctx.lineTo(cx - hemW, B);
    ctx.lineTo(cx + hemW, B);
    ctx.lineTo(cx + waistW, waistY);
    ctx.lineTo(cx + shoulderW, T + h * 0.06);
    ctx.lineTo(cx + neckW, T);
    ctx.bezierCurveTo(cx + neckW * 0.5, T + h * 0.05, cx - neckW * 0.5, T + h * 0.05, cx - neckW, T);
    ctx.stroke();

  } else if (shape === 'accessory') {
    // bag silhouette
    const bagW = w * 0.5, bagH = h * 0.44;
    const bagX = cx - bagW / 2, bagY = h * 0.32;
    const handleW = w * 0.2, handleH = h * 0.2;

    ctx.beginPath();
    ctx.roundRect(bagX, bagY, bagW, bagH, 12);
    ctx.stroke();
    // handle
    ctx.beginPath();
    ctx.moveTo(cx - handleW, bagY);
    ctx.bezierCurveTo(cx - handleW, bagY - handleH, cx + handleW, bagY - handleH, cx + handleW, bagY);
    ctx.stroke();
    // clasp
    ctx.beginPath();
    ctx.arc(cx, bagY + bagH * 0.08, w * 0.04, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

// ── Camera modal inside Wardrobe ─────────────────────────────────────────────
function CameraModal({ open, onClose, onPhotoDone }) {
  const videoRef = useRef();
  const canvasRef = useRef();
  const streamRef = useRef(null);
  const animRef = useRef(null);
  const fileRef = useRef();

  const [active, setActive] = useState(false);
  const [trace, setTrace] = useState('none');
  const [snapped, setSnapped] = useState(null);
  const [facingMode, setFacingMode] = useState('environment');

  const loop = useCallback(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;
    canvas.width = video.offsetWidth;
    canvas.height = video.offsetHeight;
    drawTrace(canvas.getContext('2d'), trace, canvas.width, canvas.height);
    animRef.current = requestAnimationFrame(loop);
  }, [trace]);

  useEffect(() => {
    if (active) animRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animRef.current);
  }, [active, loop]);

  const startCam = async () => {
    try {
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false,
      });
      streamRef.current = stream;
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      setActive(true);
      setSnapped(null);
    } catch {
      alert('Camera unavailable. Use the Upload button instead.');
    }
  };

  const stopCam = () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    setActive(false);
  };

  const flip = async () => {
    const next = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(next);
    if (active) { stopCam(); setTimeout(() => startCam(), 150); }
  };

  const snap = () => {
    const v = videoRef.current;
    const c = document.createElement('canvas');
    c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext('2d').drawImage(v, 0, 0);
    setSnapped(c.toDataURL('image/jpeg', 0.88));
    stopCam();
  };

  const handleFile = (e) => {
    const file = e.target.files[0]; if (!file) return;
    const r = new FileReader();
    r.onload = ev => { setSnapped(ev.target.result); stopCam(); };
    r.readAsDataURL(file);
    e.target.value = '';
  };

  const confirm = () => { onPhotoDone(snapped); setSnapped(null); onClose(); };
  const retake = () => { setSnapped(null); startCam(); };

  // cleanup on close
  useEffect(() => {
    if (!open) { stopCam(); setSnapped(null); setTrace('none'); }
  }, [open]);

  useEffect(() => () => stopCam(), []);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={e => { if (e.target === e.currentTarget) { onClose(); } }}>
      <div className="modal-panel sm:max-w-lg" role="dialog" aria-modal="true">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-semibold text-ink-900 dark:text-ink-100">Capture clothing</h2>
          <button className="btn-icon" onClick={onClose}><X size={16} /></button>
        </div>

        {/* Trace selector */}
        {!snapped && (
          <div className="mb-4">
            <p className="text-[11px] font-semibold text-ink-400 uppercase tracking-wider mb-2">Alignment guide</p>
            <div className="flex gap-1.5 flex-wrap">
              {TRACE_SHAPES.map(s => (
                <button key={s.id} onClick={() => setTrace(s.id)}
                  className={`chip text-xs ${trace === s.id ? 'chip-active' : 'chip-idle'}`}>
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Viewport */}
        <div className="relative rounded-2xl overflow-hidden bg-ink-950" style={{ minHeight: 280 }}>
          {snapped ? (
            <img src={snapped} alt="Captured" className="w-full object-contain max-h-[55vh]" />
          ) : (
            <>
              <video ref={videoRef} className="w-full block" autoPlay playsInline muted
                style={{ display: active ? 'block' : 'none', maxHeight: '55vh', objectFit: 'cover' }} />
              <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none"
                style={{ display: active ? 'block' : 'none' }} />
              {!active && (
                <div className="flex flex-col items-center justify-center gap-3 py-16 text-ink-500">
                  <Camera size={36} strokeWidth={1.2} />
                  <p className="text-sm font-medium">Camera is off</p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-3 mt-4 flex-wrap">
          {snapped ? (
            <>
              <button className="btn-secondary gap-2" onClick={retake}><RotateCcw size={14} /> Retake</button>
              <button className="btn-primary gap-2" onClick={confirm}><Check size={14} /> Use photo</button>
            </>
          ) : !active ? (
            <>
              <button className="btn-primary gap-2" onClick={startCam}><Camera size={14} /> Start camera</button>
              <label className="btn-secondary gap-2 cursor-pointer inline-flex">
                <Upload size={14} /> Upload
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
              </label>
            </>
          ) : (
            <>
              <button className="btn-secondary gap-2" onClick={flip}><RotateCcw size={14} /> Flip</button>
              <button onClick={snap}
                className="w-14 h-14 rounded-full flex items-center justify-center shadow-craft-lg"
                style={{ background: 'var(--accent)', border: '4px solid rgba(255,255,255,0.3)' }}>
                <div className="w-9 h-9 rounded-full bg-white/25" />
              </button>
              <button className="btn-secondary gap-2" onClick={stopCam}><Square size={14} /> Stop</button>
            </>
          )}
        </div>

        {active && trace !== 'none' && (
          <p className="text-center text-xs text-ink-400 mt-3">Align your garment inside the dashed outline, then tap the shutter.</p>
        )}
      </div>
    </div>
  );
}

// ── Cloth card ───────────────────────────────────────────────────────────────
function ClothCard({ item, onDelete }) {
  const colour = PALETTE.find(c => c.hex === item.color);
  return (
    <div className="cloth-card group">
      <div className="relative aspect-[3/4] bg-craft-50 dark:bg-ink-800 overflow-hidden">
        {item.img
          ? <img src={item.img} alt={item.name} className="w-full h-full object-cover" />
          : <div className="w-full h-full flex items-center justify-center"><Shirt size={40} className="text-ink-300 dark:text-ink-600" /></div>
        }
        <div className="absolute top-2 left-2">
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white/90 dark:bg-ink-900/90 text-ink-700 dark:text-ink-300 border border-ink-100 dark:border-ink-700">
            {item.cat}
          </span>
        </div>
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center">
          <button
            onClick={e => { e.stopPropagation(); onDelete(item.id); }}
            className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 w-9 h-9 rounded-full bg-white dark:bg-ink-900 shadow-lg flex items-center justify-center text-red-500 hover:bg-red-500 hover:text-white"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
      <div className="p-3">
        <div className="font-semibold text-sm text-ink-900 dark:text-ink-100 truncate">{item.name}</div>
        <div className="flex items-center gap-1.5 mt-1">
          <ColourDot hex={item.color} />
          <span className="text-xs text-ink-400 dark:text-ink-500">{colour?.name || 'Custom'}</span>
        </div>
        {item.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {item.tags.slice(0, 2).map(t => (
              <span key={t} className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-ink-100 dark:bg-ink-800 text-ink-500 dark:text-ink-400">{t}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Add cloth modal ──────────────────────────────────────────────────────────
function AddClothModal({ open, onClose, prefillImg, onClearPrefill }) {
  const { addCloth } = useStore();
  const [form, setForm] = useState({ name: '', cat: 'tops', color: '#1a1a1a', tags: '', img: null });

  useEffect(() => {
    if (prefillImg) setForm(f => ({ ...f, img: prefillImg }));
  }, [prefillImg]);

  const handleSave = async () => {
    if (!form.name.trim()) return;
    await addCloth({
      name: form.name.trim(), cat: form.cat, color: form.color,
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean), img: form.img,
    });
    setForm({ name: '', cat: 'tops', color: '#1a1a1a', tags: '', img: null });
    onClearPrefill?.();
    onClose();
  };

  const handleClose = () => { setForm({ name: '', cat: 'tops', color: '#1a1a1a', tags: '', img: null }); onClearPrefill?.(); onClose(); };

  return (
    <Modal open={open} onClose={handleClose} title="Add to wardrobe">
      <div className="space-y-4">
        <div>
          <label className="text-xs font-semibold text-ink-500 dark:text-ink-400 uppercase tracking-wide mb-2 block">Photo</label>
          <ImageUploadBox value={form.img} onChange={v => setForm(f => ({ ...f, img: v }))} />
        </div>
        <div>
          <label className="text-xs font-semibold text-ink-500 dark:text-ink-400 uppercase tracking-wide mb-2 block">Name</label>
          <input className="field" placeholder="e.g. White linen shirt" value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            onKeyDown={e => e.key === 'Enter' && handleSave()} />
        </div>
        <div>
          <label className="text-xs font-semibold text-ink-500 dark:text-ink-400 uppercase tracking-wide mb-2 block">Category</label>
          <select className="field" value={form.cat} onChange={e => setForm(f => ({ ...f, cat: e.target.value }))}>
            {CATEGORIES.filter(c => c.id !== 'all').map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold text-ink-500 dark:text-ink-400 uppercase tracking-wide mb-2 block">Colour</label>
          <ColourPicker value={form.color} onChange={v => setForm(f => ({ ...f, color: v }))} />
        </div>
        <div>
          <label className="text-xs font-semibold text-ink-500 dark:text-ink-400 uppercase tracking-wide mb-2 block">Tags</label>
          <input className="field" placeholder="casual, summer, favourite" value={form.tags}
            onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} />
        </div>
        <div className="flex gap-3 pt-2">
          <button className="btn-secondary flex-1" onClick={handleClose}>Cancel</button>
          <button className="btn-primary flex-1" onClick={handleSave} disabled={!form.name.trim()}>Save item</button>
        </div>
      </div>
    </Modal>
  );
}

// ── Wardrobe page ────────────────────────────────────────────────────────────
export default function Wardrobe({ addModalOpen, setAddModalOpen, prefillImg, setPrefillImg }) {
  const { clothes, delCloth } = useStore();
  const [filter, setFilter] = useState('all');
  const [cameraOpen, setCameraOpen] = useState(false);

  const filtered = filter === 'all' ? clothes : clothes.filter(c => c.cat === filter);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink-900 dark:text-ink-100">My Wardrobe</h2>
          <p className="text-xs text-ink-400 dark:text-ink-500 mt-0.5">{clothes.length} items</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-icon" onClick={() => setCameraOpen(true)} title="Capture with camera" aria-label="Open camera">
            <Camera size={16} />
          </button>
          <button className="btn-primary gap-1.5 px-4 py-2 text-xs" onClick={() => setAddModalOpen(true)}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14"/></svg>
            Add item
          </button>
        </div>
      </div>

      {/* Category chips */}
      <div className="flex gap-2 flex-wrap">
        {CATEGORIES.map(c => (
          <button key={c.id} onClick={() => setFilter(c.id)} className={`chip ${filter === c.id ? 'chip-active' : 'chip-idle'}`}>
            {c.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {clothes.length === 0 ? (
        <EmptyState
          icon={LayoutGrid}
          title="Your wardrobe is empty"
          desc="Add your first clothing item, or capture one with your camera."
          action={
            <div className="flex gap-3">
              <button className="btn-secondary gap-2" onClick={() => setCameraOpen(true)}><Camera size={14} /> Camera</button>
              <button className="btn-primary" onClick={() => setAddModalOpen(true)}>Add first item</button>
            </div>
          }
        />
      ) : filtered.length === 0 ? (
        <p className="text-sm text-ink-400 dark:text-ink-500 py-12 text-center">No items in this category.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filtered.map(item => <ClothCard key={item.id} item={item} onDelete={delCloth} />)}
        </div>
      )}

      <CameraModal
        open={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onPhotoDone={img => { setPrefillImg(img); setAddModalOpen(true); }}
      />
      <AddClothModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        prefillImg={prefillImg}
        onClearPrefill={() => setPrefillImg(null)}
      />
    </div>
  );
}
