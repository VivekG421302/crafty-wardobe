import { useRef, useState } from 'react';
import { Download, Upload, Trash2, Shirt, Sparkles, ShoppingBag, HardDrive } from 'lucide-react';
import { useStore } from '../store/useStore';
import { SectionHeader, StatCard } from '../components/UI';

export default function Migrate() {
  const { clothes, outfits, accessories, exportData, importData, clearAll } = useStore();
  const importRef = useRef();
  const [confirming, setConfirming] = useState(false);

  const handleClear = () => {
    if (!confirming) { setConfirming(true); return; }
    clearAll();
    setConfirming(false);
  };

  return (
    <div className="space-y-6 max-w-xl">
      <SectionHeader title="Migrate data" />

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Clothing items" value={clothes.length} icon={Shirt} />
        <StatCard label="Outfits" value={outfits.length} icon={Sparkles} />
        <StatCard label="Accessories" value={accessories.length} icon={ShoppingBag} />
      </div>

      {/* Export */}
      <div className="card p-6">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-green-600 dark:text-green-400 flex-shrink-0">
            <Download size={20} />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-ink-900 dark:text-ink-100 mb-1">Export all data</h3>
            <p className="text-sm text-ink-500 dark:text-ink-400 mb-4">
              Download a complete JSON backup of your wardrobe, outfits, and accessories. Store it safely.
            </p>
            <button className="btn-secondary gap-2" onClick={exportData}>
              <Download size={14} /> Download backup
            </button>
          </div>
        </div>
      </div>

      {/* Import */}
      <div className="card p-6">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 flex-shrink-0">
            <Upload size={20} />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-ink-900 dark:text-ink-100 mb-1">Import data</h3>
            <p className="text-sm text-ink-500 dark:text-ink-400 mb-4">
              Restore from a JSON backup. Duplicate items (matching IDs) are skipped automatically.
            </p>
            <label className="btn-secondary gap-2 cursor-pointer inline-flex">
              <Upload size={14} /> Choose JSON file
              <input
                ref={importRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={e => { if (e.target.files[0]) { importData(e.target.files[0]); e.target.value = ''; } }}
              />
            </label>
          </div>
        </div>
      </div>

      {/* Future backend note */}
      <div className="card p-5 border-dashed">
        <div className="flex items-start gap-3">
          <HardDrive size={18} className="text-ink-400 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-sm text-ink-700 dark:text-ink-300 mb-1">Backend sync coming soon</h3>
            <p className="text-xs text-ink-400 dark:text-ink-500 leading-relaxed">
              This app is designed to connect to a Spring Boot + Hibernate + MySQL backend.
              Once connected, your data will sync across devices automatically.
              Export your data now to preserve it for migration.
            </p>
          </div>
        </div>
      </div>

      {/* Danger zone */}
      <div className="card p-6 border-red-200 dark:border-red-900/50">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center text-red-500 flex-shrink-0">
            <Trash2 size={20} />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-ink-900 dark:text-ink-100 mb-1">Clear all data</h3>
            <p className="text-sm text-ink-500 dark:text-ink-400 mb-4">
              Permanently delete everything. This action cannot be undone. Export first if you want a backup.
            </p>
            {confirming ? (
              <div className="flex gap-2">
                <button className="btn-danger gap-2" onClick={handleClear}>
                  <Trash2 size={14} /> Yes, delete everything
                </button>
                <button className="btn-ghost" onClick={() => setConfirming(false)}>Cancel</button>
              </div>
            ) : (
              <button className="btn-secondary border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 gap-2" onClick={handleClear}>
                <Trash2 size={14} /> Clear all data
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
