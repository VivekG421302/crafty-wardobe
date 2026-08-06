import { useRef, useState } from 'react';
import { Download, Upload, Trash2, Shirt, Sparkles, ShoppingBag, HardDrive } from 'lucide-react';
import { useStore } from '../store/useStore';
import { SectionHeader } from '../components/UI';

function StatBox({ label, value, icon: Icon, color }) {
  return (
    <div className="card p-4 flex flex-col items-center text-center gap-2">
      {/* Fixed square icon box — flex-shrink-0 + explicit w/h prevent oval on mobile */}
      <div
        className={`flex-shrink-0 flex items-center justify-center rounded-xl ${color}`}
        style={{ width: 40, height: 40 }}
      >
        <Icon size={18} />
      </div>
      <div className="text-2xl font-display font-bold text-ink-900 dark:text-ink-100">{value}</div>
      <div className="text-xs text-ink-500 dark:text-ink-400 font-medium leading-tight">{label}</div>
    </div>
  );
}

function ActionCard({ icon: Icon, iconBg, title, desc, children }) {
  return (
    <div className="card p-5">
      <div className="flex items-start gap-4">
        <div
          className={`flex-shrink-0 flex items-center justify-center rounded-xl ${iconBg}`}
          style={{ width: 44, height: 44 }}
        >
          <Icon size={20} />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-ink-900 dark:text-ink-100 mb-1">{title}</h3>
          <p className="text-sm text-ink-500 dark:text-ink-400 mb-4 leading-relaxed">{desc}</p>
          {children}
        </div>
      </div>
    </div>
  );
}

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

      {/* Stats — 3-col always, no wrapping */}
      <div className="grid grid-cols-3 gap-3">
        <StatBox label="Clothing" value={clothes.length} icon={Shirt}
          color="bg-craft-100 dark:bg-craft-900/30 text-craft-600 dark:text-craft-400" />
        <StatBox label="Outfits" value={outfits.length} icon={Sparkles}
          color="bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400" />
        <StatBox label="Accessories" value={accessories.length} icon={ShoppingBag}
          color="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" />
      </div>

      {/* Export */}
      <ActionCard
        icon={Download}
        iconBg="bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
        title="Export all data"
        desc="Download a complete JSON backup of your wardrobe, outfits, and accessories."
      >
        <button className="btn-secondary gap-2" onClick={exportData}>
          <Download size={14} /> Download backup
        </button>
      </ActionCard>

      {/* Import */}
      <ActionCard
        icon={Upload}
        iconBg="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
        title="Import data"
        desc="Restore from a JSON backup. Items with matching IDs are skipped automatically."
      >
        <label className="btn-secondary gap-2 cursor-pointer inline-flex">
          <Upload size={14} /> Choose JSON file
          <input ref={importRef} type="file" accept=".json,application/json" className="hidden"
            onChange={e => { if (e.target.files[0]) { importData(e.target.files[0]); e.target.value = ''; } }} />
        </label>
      </ActionCard>

      {/* Backend note */}
      <div className="card p-4 border-dashed">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 mt-0.5" style={{ width: 18, height: 18 }}>
            <HardDrive size={18} className="text-ink-400" />
          </div>
          <div>
            <h3 className="font-semibold text-sm text-ink-700 dark:text-ink-300 mb-1">Backend sync — coming soon</h3>
            <p className="text-xs text-ink-400 dark:text-ink-500 leading-relaxed">
              This app is designed to connect to a Spring Boot + Hibernate + MySQL backend.
              Once connected, data syncs across devices automatically. Export now to preserve your data.
            </p>
          </div>
        </div>
      </div>

      {/* Danger zone */}
      <ActionCard
        icon={Trash2}
        iconBg="bg-red-100 dark:bg-red-900/30 text-red-500"
        title="Clear all data"
        desc="Permanently delete everything stored locally. This cannot be undone — export first."
      >
        {confirming ? (
          <div className="flex gap-2 flex-wrap">
            <button className="btn-danger gap-2" onClick={handleClear}>
              <Trash2 size={14} /> Yes, delete everything
            </button>
            <button className="btn-ghost" onClick={() => setConfirming(false)}>Cancel</button>
          </div>
        ) : (
          <button
            className="btn-secondary gap-2"
            style={{ borderColor: '#fca5a5', color: '#ef4444' }}
            onClick={handleClear}
          >
            <Trash2 size={14} /> Clear all data
          </button>
        )}
      </ActionCard>
    </div>
  );
}
