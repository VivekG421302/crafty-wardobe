import { Info } from 'lucide-react';
import { COLOUR_PAIRS, STYLE_TIPS } from '../lib/colours';
import { SectionHeader } from '../components/UI';

const TYPE_COLORS = {
  Classic:       'bg-ink-100 dark:bg-ink-800 text-ink-600 dark:text-ink-400',
  Tonal:         'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400',
  Complementary: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
  Bold:          'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400',
};

function RatingBar({ rating }) {
  return (
    <div className="flex gap-0.5">
      {[...Array(5)].map((_, i) => (
        <div
          key={i}
          className={`h-1 rounded-full flex-1 ${i < rating ? '' : 'bg-ink-100 dark:bg-ink-800'}`}
          style={i < rating ? { background: 'var(--accent)' } : {}}
        />
      ))}
    </div>
  );
}

function PairCard({ pair }) {
  return (
    <div className="card overflow-hidden hover:shadow-craft-lg hover:-translate-y-0.5 transition-all duration-300">
      <div className="flex h-16">
        <div className="flex-1" style={{ background: pair.a }} />
        <div className="flex-1" style={{ background: pair.b }} />
      </div>
      <div className="p-3">
        <div className="flex items-start justify-between gap-2 mb-1">
          <span className="text-xs font-bold text-ink-900 dark:text-ink-100 leading-tight">
            {pair.an} + {pair.bn}
          </span>
          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md flex-shrink-0 ${TYPE_COLORS[pair.type] || TYPE_COLORS.Classic}`}>
            {pair.type}
          </span>
        </div>
        <p className="text-[11px] text-ink-500 dark:text-ink-400 mb-2">{pair.vibe}</p>
        <RatingBar rating={pair.rating} />
      </div>
    </div>
  );
}

export default function ColourGuide() {
  const grouped = {
    Classic:       COLOUR_PAIRS.filter(p => p.type === 'Classic'),
    Tonal:         COLOUR_PAIRS.filter(p => p.type === 'Tonal'),
    Complementary: COLOUR_PAIRS.filter(p => p.type === 'Complementary'),
    Bold:          COLOUR_PAIRS.filter(p => p.type === 'Bold'),
  };

  return (
    <div className="space-y-8">
      <SectionHeader title="Colour Guide" />
      {Object.entries(grouped).map(([type, pairs]) => (
        <section key={type}>
          <div className="flex items-center gap-2 mb-4">
            <h3 className="font-display font-semibold text-ink-800 dark:text-ink-200">{type}</h3>
            <div className="flex-1 h-px bg-ink-100 dark:bg-ink-800" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {pairs.map((p, i) => <PairCard key={i} pair={p} />)}
          </div>
        </section>
      ))}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <h3 className="font-display font-semibold text-ink-800 dark:text-ink-200">Style tips</h3>
          <div className="flex-1 h-px bg-ink-100 dark:bg-ink-800" />
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          {STYLE_TIPS.map((tip, i) => (
            <div key={i} className="card p-4 flex gap-3">
              <div className="w-8 h-8 rounded-lg bg-accent-soft flex items-center justify-center flex-shrink-0 mt-0.5">
                <Info size={14} className="text-accent" />
              </div>
              <div>
                <div className="text-sm font-semibold text-ink-900 dark:text-ink-100 mb-1">{tip.title}</div>
                <p className="text-xs text-ink-500 dark:text-ink-400 leading-relaxed">{tip.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
