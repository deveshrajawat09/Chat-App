import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { EMOJI_CATEGORIES } from '../../data/mockData';

interface EmojiPickerProps {
  onSelect: (emoji: string) => void;
  onClose: () => void;
}

const categories = Object.keys(EMOJI_CATEGORIES) as (keyof typeof EMOJI_CATEGORIES)[];
const categoryIcons: Record<string, string> = {
  'Smileys': '😀', 'People': '👋', 'Nature': '🐶', 'Food': '🍎',
  'Activities': '⚽', 'Objects': '💻', 'Symbols': '❤️',
};

export function EmojiPickerPanel({ onSelect, onClose }: EmojiPickerProps) {
  const [activeCategory, setActiveCategory] = useState<string>('Smileys');
  const [search, setSearch] = useState('');

  const displayedEmojis = search
    ? Object.values(EMOJI_CATEGORIES).flat().filter(e =>
        e.toLowerCase().includes(search.toLowerCase())
      )
    : EMOJI_CATEGORIES[activeCategory as keyof typeof EMOJI_CATEGORIES] || [];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 10 }}
      className="absolute bottom-16 right-4 z-50 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 w-72"
    >
      {/* Search */}
      <div className="p-3 border-b border-slate-200 dark:border-slate-700">
        <input
          type="text"
          placeholder="Search emoji..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          autoFocus
          className="w-full bg-slate-100 dark:bg-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/30"
        />
      </div>

      {/* Category tabs */}
      {!search && (
        <div className="flex gap-1 px-2 py-1.5 border-b border-slate-200 dark:border-slate-700 overflow-x-auto">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              title={cat}
              className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-base transition-colors ${
                activeCategory === cat
                  ? 'bg-purple-100 dark:bg-purple-900/40'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {categoryIcons[cat]}
            </button>
          ))}
        </div>
      )}

      {/* Emoji Grid */}
      <div className="p-2 grid grid-cols-8 gap-0.5 max-h-52 overflow-y-auto">
        {displayedEmojis.map((emoji, i) => (
          <button
            key={`${emoji}-${i}`}
            onClick={() => { onSelect(emoji); onClose(); }}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            {emoji}
          </button>
        ))}
      </div>

      {/* Category label */}
      {!search && (
        <div className="px-3 py-2 border-t border-slate-200 dark:border-slate-700">
          <p className="text-xs text-slate-400" style={{ fontWeight: 500 }}>{activeCategory}</p>
        </div>
      )}
    </motion.div>
  );
}
