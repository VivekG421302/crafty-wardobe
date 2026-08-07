import { useState, useRef, useEffect, useCallback } from 'react';
import { Shirt, Trash2, LayoutGrid, Camera, Upload, RotateCcw, X, Check, Square } from 'lucide-react';
import { useStore } from '../store/useStore';
import { CATEGORIES, PALETTE, TRACE_SHAPES } from '../lib/colours';
import { Modal, ColourPicker, ColourDot, EmptyState, SectionHeader, ImageUploadBox } from '../components/UI';

// ── Trace drawing ────────────────────────────────────────────────────────────
// Draws garment silhouette guides using a normalized 100×100 coordinate space
// that scales to any canvas size. All coordinates are in [0..100] units.
function drawTrace(ctx, shape, w, h) {
  ctx.clearRect(0, 0, w, h);
  if (!shape || shape === 'none') return;

  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || 'hsl(28,72%,46%)';
  ctx.save();

  // Scale transform: all path coords are in [0..100] normalized space
  ctx.scale(w / 100, h / 100);

  ctx.strokeStyle = accent;
  // lineWidth in normalized space (~2.5px visual)
  ctx.lineWidth = 2.5 / Math.min(w / 100, h / 100);
  ctx.setLineDash([1.8, 1.4]);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = accent;
  ctx.shadowBlur = 6 / Math.min(w / 100, h / 100);

  // Helper: draw a path from an array of [x,y] points, optionally closed
  const poly = (pts, close = false) => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    if (close) ctx.closePath();
    ctx.stroke();
  };

  // Helper: bezier curve segments [[x,y,cp1x,cp1y,cp2x,cp2y] or [x,y]]
  const bez = (start, segments) => {
    ctx.beginPath();
    ctx.moveTo(start[0], start[1]);
    for (const s of segments) {
      if (s.length === 2) ctx.lineTo(s[0], s[1]);
      else ctx.bezierCurveTo(s[2], s[3], s[4], s[5], s[0], s[1]);
    }
    ctx.stroke();
  };

  if (shape === 'tshirt') {
    // Normalized coords: center=50, top body≈18, bottom≈90
    // Left side (mirror of right)
    bez([38, 18], [
      [15, 28, 36, 19, 20, 24],   // shoulder slope left
      [10, 36, 12, 30, 10, 33],   // sleeve outer left
      [14, 42, 10, 39, 12, 41],   // sleeve cuff left
      [28, 38, 16, 43, 24, 40],   // sleeve inner left
      [28, 90],                    // body left side
      [72, 90],                    // bottom
      [72, 38, 72, 90, 72, 38],    // body right side
      [86, 42, 74, 40, 82, 42],   // sleeve inner right
      [90, 36, 88, 41, 90, 39],   // sleeve cuff right
      [85, 28, 90, 33, 88, 30],   // sleeve outer right
      [62, 18, 80, 24, 64, 19],   // shoulder slope right
      [56, 15, 60, 17, 58, 15],   // right collar
    ]);
    // neck scoop
    ctx.beginPath();
    ctx.moveTo(56, 15);
    ctx.bezierCurveTo(56, 22, 44, 22, 44, 15);
    ctx.stroke();
    // close left collar
    ctx.beginPath();
    ctx.moveTo(44, 15);
    ctx.lineTo(38, 18);
    ctx.stroke();

  } else if (shape === 'hoodie') {
    // Body same as tshirt but wider sleeves + ribbed hem
    bez([40, 20], [
      [14, 30, 38, 21, 18, 25],
      [8, 40, 11, 32, 8, 36],
      [12, 47, 8, 43, 10, 46],
      [26, 42, 14, 48, 22, 44],
      [26, 92],
      [74, 92],
      [74, 42, 74, 92, 74, 42],
      [88, 47, 78, 44, 86, 46],
      [92, 40, 90, 43, 92, 43],
      [86, 30, 92, 36, 89, 32],
      [60, 20, 82, 25, 62, 21],
      [55, 17],
    ]);
    // neck
    ctx.beginPath();
    ctx.moveTo(55, 17);
    ctx.bezierCurveTo(55, 24, 45, 24, 45, 17);
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(45, 17); ctx.lineTo(40, 20); ctx.stroke();
    // hood outline
    ctx.beginPath();
    ctx.moveTo(45, 22);
    ctx.bezierCurveTo(28, 22, 22, 2, 50, 4);
    ctx.bezierCurveTo(78, 2, 72, 22, 55, 22);
    ctx.stroke();
    // kangaroo pocket
    ctx.beginPath();
    ctx.roundRect(37, 68, 26, 14, 3);
    ctx.stroke();

  } else if (shape === 'pants') {
    // Waistband top, hips, legs split at ~52
    poly([
      [24, 8], [76, 8],   // waistband top
      [78, 16],           // right hip
      [68, 52],           // right inner thigh
      [68, 94],           // right ankle
      [56, 94],           // right ankle inner
      [56, 52],           // crotch right
    ], false);
    poly([
      [44, 52],           // crotch left
      [44, 94],           // left ankle inner
      [32, 94],           // left ankle outer
      [32, 52],           // left inner thigh
      [22, 16],           // left hip
      [24, 8],            // waistband
    ], false);
    // crotch curve
    ctx.beginPath();
    ctx.moveTo(44, 52);
    ctx.bezierCurveTo(46, 48, 54, 48, 56, 52);
    ctx.stroke();
    // waistband bottom line
    ctx.beginPath();
    ctx.moveTo(24, 8); ctx.lineTo(76, 8);
    ctx.stroke();
    // belt loops hint
    for (const x of [30, 42, 58, 70]) {
      ctx.beginPath(); ctx.moveTo(x, 8); ctx.lineTo(x, 14); ctx.stroke();
    }

  } else if (shape === 'dress') {
    // Fitted bodice, waist, flared skirt
    bez([42, 10], [
      [22, 17, 40, 11, 26, 13],  // left shoulder
      [18, 70, 16, 25, 14, 55],  // left side A-line flare
      [30, 96],                   // left hem
      [70, 96],                   // bottom hem
      [82, 70, 86, 55, 84, 25],  // right side
      [78, 17, 74, 13, 60, 11],  // right shoulder
      [58, 10],                   // right collar
    ]);
    // neck
    ctx.beginPath();
    ctx.moveTo(58, 10);
    ctx.bezierCurveTo(58, 17, 42, 17, 42, 10);
    ctx.stroke();
    // waist seam hint
    ctx.beginPath();
    ctx.moveTo(22, 40);
    ctx.bezierCurveTo(36, 44, 64, 44, 78, 40);
    ctx.stroke();

  } else if (shape === 'accessory') {
    // Handbag: structured tote shape
    const bx = 22, by = 28, bw = 56, bh = 52, r = 6;
    // bag body
    ctx.beginPath();
    ctx.moveTo(bx + r, by);
    ctx.lineTo(bx + bw - r, by);
    ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + r);
    ctx.lineTo(bx + bw, by + bh - r);
    ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw - r, by + bh);
    ctx.lineTo(bx + r, by + bh);
    ctx.quadraticCurveTo(bx, by + bh, bx, by + bh - r);
    ctx.lineTo(bx, by + r);
    ctx.quadraticCurveTo(bx, by, bx + r, by);
    ctx.stroke();
    // left handle
    ctx.beginPath();
    ctx.moveTo(32, by);
    ctx.bezierCurveTo(32, 12, 44, 10, 44, 18);
    ctx.bezierCurveTo(44, 24, 38, 26, 38, by);
    ctx.stroke();
    // right handle
    ctx.beginPath();
    ctx.moveTo(62, by);
    ctx.bezierCurveTo(62, 12, 68, 10, 68, 18);
    ctx.bezierCurveTo(68, 24, 56, 26, 56, by);
    ctx.stroke();
    // clasp
    ctx.beginPath();
    ctx.ellipse(50, by + 4, 4, 3, 0, 0, Math.PI * 2);
    ctx.stroke();
    // front pocket line
    ctx.beginPath();
    ctx.moveTo(30, by + bh * 0.55);
    ctx.lineTo(70, by + bh * 0.55);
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
    // Use getBoundingClientRect for accurate CSS-rendered size
    const rect = video.getBoundingClientRect();
    const cw = Math.round(rect.width) || video.offsetWidth || 320;
    const ch = Math.round(rect.height) || video.offsetHeight || 240;
    // Only resize if changed (avoids clearing every frame unnecessarily)
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    drawTrace(canvas.getContext('2d'), trace, cw, ch);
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

        {/* Viewport — 4:3 ratio container so canvas always matches video */}
        <div className="relative rounded-2xl overflow-hidden bg-ink-950" style={{ aspectRatio: '4/3', maxHeight: '58vh' }}>
          {snapped ? (
            <img src={snapped} alt="Captured" className="absolute inset-0 w-full h-full object-contain" />
          ) : (
            <>
              <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" autoPlay playsInline muted
                style={{ display: active ? 'block' : 'none' }} />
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
