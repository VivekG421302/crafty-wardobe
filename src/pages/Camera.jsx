import { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, Upload, RotateCcw, Check, Square } from 'lucide-react';
import { TRACE_SHAPES } from '../lib/colours';
import { SectionHeader } from '../components/UI';

function drawTraceShape(ctx, shape, w, h) {
  ctx.clearRect(0, 0, w, h);
  if (shape === 'none') return;

  const accent = getComputedStyle(document.documentElement)
    .getPropertyValue('--accent').trim() || 'hsl(28,72%,46%)';

  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.setLineDash([10, 7]);
  ctx.lineCap = 'round';
  ctx.shadowColor = accent;
  ctx.shadowBlur = 6;

  const cx = w / 2;
  ctx.beginPath();

  if (shape === 'tshirt') {
    const top = h * 0.08, sw = w * 0.44, sh = h * 0.52, neck = w * 0.1, sl = w * 0.16;
    ctx.moveTo(cx - neck, top);
    ctx.lineTo(cx - sw, top + sl);
    ctx.lineTo(cx - sw * 0.78, top + sl * 1.25);
    ctx.lineTo(cx - sw * 0.54, top + sl * 1.0);
    ctx.lineTo(cx - sw * 0.54, top + sh);
    ctx.lineTo(cx + sw * 0.54, top + sh);
    ctx.lineTo(cx + sw * 0.54, top + sl * 1.0);
    ctx.lineTo(cx + sw * 0.78, top + sl * 1.25);
    ctx.lineTo(cx + sw, top + sl);
    ctx.lineTo(cx + neck, top);
    ctx.arcTo(cx, top - neck * 0.6, cx - neck, top, neck * 0.85);
  } else if (shape === 'hoodie') {
    const top = h * 0.06, sw = w * 0.46, sh = h * 0.56, neck = w * 0.12, sl = w * 0.18;
    ctx.moveTo(cx - neck, top + neck * 0.5);
    ctx.lineTo(cx - sw, top + sl);
    ctx.lineTo(cx - sw * 0.84, top + sl * 1.3);
    ctx.lineTo(cx - sw * 0.58, top + sl * 1.05);
    ctx.lineTo(cx - sw * 0.58, top + sh);
    ctx.lineTo(cx + sw * 0.58, top + sh);
    ctx.lineTo(cx + sw * 0.58, top + sl * 1.05);
    ctx.lineTo(cx + sw * 0.84, top + sl * 1.3);
    ctx.lineTo(cx + sw, top + sl);
    ctx.lineTo(cx + neck, top + neck * 0.5);
    ctx.bezierCurveTo(cx + neck * 0.4, top - neck * 0.1, cx - neck * 0.4, top - neck * 0.1, cx - neck, top + neck * 0.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, top + neck * 0.65, neck * 1.05, 0, Math.PI * 2);
  } else if (shape === 'pants') {
    const top = h * 0.18, bw = w * 0.4, ph = h * 0.72;
    ctx.moveTo(cx - bw, top);
    ctx.lineTo(cx - bw, top + ph * 0.46);
    ctx.lineTo(cx - bw * 0.14, top + ph * 0.46);
    ctx.lineTo(cx - bw * 0.14, top + ph);
    ctx.lineTo(cx + bw * 0.14, top + ph);
    ctx.lineTo(cx + bw * 0.14, top + ph * 0.46);
    ctx.lineTo(cx + bw, top + ph * 0.46);
    ctx.lineTo(cx + bw, top);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - bw, top);
    ctx.lineTo(cx + bw, top);
  } else if (shape === 'dress') {
    const top = h * 0.04, tw = w * 0.33, bw = w * 0.48, sh = h * 0.9;
    ctx.moveTo(cx - tw, top);
    ctx.lineTo(cx - tw, top + sh * 0.38);
    ctx.lineTo(cx - bw, top + sh);
    ctx.lineTo(cx + bw, top + sh);
    ctx.lineTo(cx + tw, top + sh * 0.38);
    ctx.lineTo(cx + tw, top);
    ctx.bezierCurveTo(cx + tw * 0.5, top - h * 0.04, cx - tw * 0.5, top - h * 0.04, cx - tw, top);
  } else if (shape === 'accessory') {
    const cy = h / 2;
    ctx.ellipse(cx, cy, w * 0.3, h * 0.22, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(cx - w * 0.18, cy - h * 0.12, w * 0.36, h * 0.24, 8);
  }

  ctx.stroke();
}

export default function CameraPage({ onPhotoTaken }) {
  const videoRef = useRef();
  const canvasRef = useRef();
  const streamRef = useRef(null);
  const animRef = useRef(null);
  const fileRef = useRef();

  const [active, setActive] = useState(false);
  const [trace, setTrace] = useState('none');
  const [snapped, setSnapped] = useState(null);
  const [facingMode, setFacingMode] = useState('environment');

  const drawLoop = useCallback(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;
    canvas.width = video.offsetWidth;
    canvas.height = video.offsetHeight;
    drawTraceShape(canvas.getContext('2d'), trace, canvas.width, canvas.height);
    animRef.current = requestAnimationFrame(drawLoop);
  }, [trace]);

  useEffect(() => {
    if (active) {
      animRef.current = requestAnimationFrame(drawLoop);
    }
    return () => cancelAnimationFrame(animRef.current);
  }, [active, drawLoop]);

  const startCamera = async () => {
    try {
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      setActive(true);
      setSnapped(null);
    } catch {
      alert('Camera not available. Please use the Upload option.');
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    setActive(false);
  };

  const flipCamera = async () => {
    const next = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(next);
    if (active) {
      stopCamera();
      setTimeout(() => startCamera(), 200);
    }
  };

  const snap = () => {
    const video = videoRef.current;
    const c = document.createElement('canvas');
    c.width = video.videoWidth;
    c.height = video.videoHeight;
    c.getContext('2d').drawImage(video, 0, 0);
    setSnapped(c.toDataURL('image/jpeg', 0.88));
    stopCamera();
  };

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => { setSnapped(ev.target.result); stopCamera(); };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const saveToWardrobe = () => {
    onPhotoTaken(snapped);
    setSnapped(null);
  };

  const retake = () => { setSnapped(null); startCamera(); };

  useEffect(() => () => stopCamera(), []);

  return (
    <div className="space-y-5 max-w-lg mx-auto">
      <SectionHeader title="Camera" />

      {/* Trace selector */}
      <div className="card p-4">
        <p className="text-xs font-semibold text-ink-500 dark:text-ink-400 uppercase tracking-wide mb-3">
          Alignment guide
        </p>
        <div className="flex gap-2 flex-wrap">
          {TRACE_SHAPES.map(s => (
            <button
              key={s.id}
              onClick={() => setTrace(s.id)}
              className={`chip text-xs ${trace === s.id ? 'chip-active' : 'chip-idle'}`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Camera / Preview */}
      <div className="card overflow-hidden">
        {snapped ? (
          <div className="relative">
            <img src={snapped} alt="Captured" className="w-full object-contain max-h-[60vh]" />
          </div>
        ) : (
          <div className="relative bg-ink-950 min-h-[320px] flex items-center justify-center">
            <video
              ref={videoRef}
              className="w-full object-cover"
              autoPlay
              playsInline
              muted
              style={{ display: active ? 'block' : 'none' }}
            />
            <canvas
              ref={canvasRef}
              className="absolute inset-0 w-full h-full pointer-events-none"
              style={{ display: active ? 'block' : 'none' }}
            />
            {!active && (
              <div className="flex flex-col items-center gap-3 py-16 text-ink-400">
                <Camera size={40} strokeWidth={1.2} />
                <p className="text-sm font-medium">Camera is off</p>
              </div>
            )}
          </div>
        )}

        {/* Controls */}
        <div className="p-4 flex items-center justify-center gap-3 flex-wrap bg-white dark:bg-ink-900 border-t border-ink-100 dark:border-ink-800">
          {snapped ? (
            <>
              <button className="btn-secondary gap-2" onClick={retake}>
                <RotateCcw size={15} /> Retake
              </button>
              <button className="btn-primary gap-2" onClick={saveToWardrobe}>
                <Check size={15} /> Add to wardrobe
              </button>
            </>
          ) : (
            <>
              {!active ? (
                <button className="btn-primary gap-2" onClick={startCamera}>
                  <Camera size={15} /> Start camera
                </button>
              ) : (
                <>
                  <button className="btn-secondary gap-2" onClick={flipCamera} title="Flip camera">
                    <RotateCcw size={15} /> Flip
                  </button>
                  <button
                    onClick={snap}
                    className="w-14 h-14 rounded-full border-4 border-white dark:border-ink-700 shadow-craft-lg flex items-center justify-center"
                    style={{ background: 'var(--accent)' }}
                    aria-label="Take photo"
                  >
                    <div className="w-10 h-10 rounded-full bg-white/30" />
                  </button>
                  <button className="btn-secondary gap-2" onClick={stopCamera}>
                    <Square size={15} /> Stop
                  </button>
                </>
              )}
              <label className="btn-secondary gap-2 cursor-pointer">
                <Upload size={15} /> Upload
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
              </label>
            </>
          )}
        </div>
      </div>

      {/* Tip */}
      {active && trace !== 'none' && (
        <p className="text-xs text-center text-ink-400 dark:text-ink-500 px-4">
          Align your garment inside the dashed outline, then tap the shutter.
        </p>
      )}
    </div>
  );
}
