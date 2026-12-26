import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import {
  RECIPE_TYPE_STATS,
  REFERENCE_CATALOG,
  TAG_COUNTS,
  TEXTURE_CATEGORY_STATS,
  getReferenceKey,
  type ReferenceItem,
} from '../data/createReference';

interface ReferenceViewProps {
  checkedItems: string[];
  onToggleCheckedItem: (id: string) => void;
}

type CategoryFilter =
  | 'all'
  | ReferenceItem['category'];

const CATEGORY_TABS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'block', label: 'Blocks' },
  { id: 'item', label: 'Items' },
  { id: 'entity', label: 'Entities' },
  { id: 'fluid', label: 'Fluids' },
  { id: 'enchantment', label: 'Enchantments' },
  { id: 'damage_type', label: 'Damage types' },
  { id: 'neoforge_data', label: 'NeoForge data' },
];

export function ReferenceView({
  checkedItems,
  onToggleCheckedItem,
}: ReferenceViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [recipeFilter, setRecipeFilter] = useState<'all' | 'create' | 'minecraft'>('all');

  const filteredCatalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    return REFERENCE_CATALOG.filter((entry) => {
      if (category !== 'all' && entry.category !== category) return false;
      if (!q) return true;
      return (
        entry.id.toLowerCase().includes(q) ||
        entry.name.toLowerCase().includes(q) ||
        entry.subsystem.toLowerCase().includes(q) ||
        entry.portNote.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  const filteredRecipes = useMemo(() => {
    if (recipeFilter === 'all') return RECIPE_TYPE_STATS;
    return RECIPE_TYPE_STATS.filter((r) => r.category === recipeFilter);
  }, [recipeFilter]);

  const maxRecipeCount = Math.max(...RECIPE_TYPE_STATS.map((r) => r.count));
  const totalRecipes = RECIPE_TYPE_STATS.reduce((sum, r) => sum + r.count, 0);
  const totalTextures = TEXTURE_CATEGORY_STATS.reduce((sum, t) => sum + t.count, 0);
  const completedInView = filteredCatalog.filter((entry) =>
    checkedItems.includes(getReferenceKey(entry))
  ).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Create 6.0.10 Content Reference
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            Structured registry checklist, complete entity/fluid/damage-type lists, and exact recipe & texture counts extracted from the attached 283-page reference PDF.
          </p>
        </div>
        <div className="text-sm font-mono tabular-nums text-ink-secondary shrink-0">
          {checkedItems.length}/{REFERENCE_CATALOG.length} reviewed
        </div>
      </div>

      {/* Registry Checklist */}
      <section className="bg-surface border border-border-hairline rounded-lg overflow-hidden">
        <div className="p-5 border-b border-border-hairline space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <label htmlFor="ref-search" className="sr-only">
                Search registry entries
              </label>
              <input
                id="ref-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search IDs, names, or subsystems (e.g. cogwheel, basin)"
                className="w-full pl-9 pr-9 py-2 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:outline-none focus:border-brass"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="text-xs font-mono tabular-nums text-ink-muted whitespace-nowrap shrink-0">
              Showing {filteredCatalog.length} entries · {completedInView} checked
            </div>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 p-1 bg-subtle rounded-lg w-fit max-w-full overflow-x-auto"
            role="tablist"
            aria-label="Filter reference category"
          >
            {CATEGORY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={category === tab.id}
                onClick={() => setCategory(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  category === tab.id
                    ? 'bg-surface text-ink shadow-sm'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          {filteredCatalog.length === 0 ? (
            <div className="px-6 py-12 text-center space-y-3">
              <p className="text-sm font-medium text-ink">No matching registry entries</p>
              <p className="text-xs text-ink-muted">
                Adjust your search term or category filter to view matching Create 6.0.10 entries.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategory('all');
                }}
                className="px-3.5 py-1.5 text-xs font-medium text-ink bg-subtle hover:bg-border-hairline rounded-md transition-colors cursor-pointer"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="border-b border-border-hairline bg-canvas text-xs font-medium text-ink-muted">
                  <th className="px-5 py-3 w-12">Done</th>
                  <th className="px-4 py-3">Registry ID</th>
                  <th className="px-4 py-3">Display Name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Subsystem</th>
                  <th className="px-5 py-3">Porting Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-hairline">
                {filteredCatalog.map((entry) => {
                  const rowKey = getReferenceKey(entry);
                  const checked = checkedItems.includes(rowKey);
                  return (
                    <tr key={rowKey} className="hover:bg-canvas/60 transition-colors">
                      <td className="px-5 py-2.5">
                        <input
                          type="checkbox"
                          aria-label={`Mark ${entry.name} (${entry.category.replace('_', ' ')}) reviewed`}
                          checked={checked}
                          onChange={() => onToggleCheckedItem(rowKey)}
                          className="h-4 w-4 rounded accent-[#9a6b26] cursor-pointer"
                        />
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs text-ink whitespace-nowrap">
                        {entry.id}
                      </td>
                      <td
                        className={`px-4 py-2.5 font-medium whitespace-nowrap ${
                          checked ? 'line-through text-ink-muted' : 'text-ink'
                        }`}
                      >
                        {entry.name}
                      </td>
                      <td className="px-4 py-2.5 text-xs text-ink-secondary whitespace-nowrap">
                        {entry.category.replace('_', ' ')}
                      </td>
                      <td className="px-4 py-2.5 text-xs text-ink-secondary whitespace-nowrap">
                        {entry.subsystem}
                      </td>
                      <td className="px-5 py-2.5 text-xs text-ink-muted">
                        {entry.portNote}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* Recipes & Textures Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-surface border border-border-hairline rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-border-hairline flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-ink">Recipe types</h2>
              <p className="text-xs text-ink-muted font-mono tabular-nums">
                {totalRecipes.toLocaleString()} total JSON recipes across {RECIPE_TYPE_STATS.length} types
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 bg-subtle rounded-lg">
              {(['all', 'create', 'minecraft'] as const).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setRecipeFilter(filter)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    recipeFilter === filter
                      ? 'bg-surface text-ink shadow-sm'
                      : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  {filter === 'all' ? 'All' : filter === 'create' ? 'create:*' : 'minecraft:*'}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-border-hairline max-h-[520px] overflow-y-auto">
            {filteredRecipes.map((stat) => {
              const widthPct = Math.max(2, Math.round((stat.count / maxRecipeCount) * 100));
              return (
                <div key={stat.type} className="px-6 py-2.5 flex items-center gap-4">
                  <div className="w-52 shrink-0 min-w-0">
                    <div className="text-xs font-mono text-ink truncate">{stat.type}</div>
                    <div className="text-[11px] text-ink-muted truncate">{stat.machine}</div>
                  </div>
                  <div className="flex-1 h-2 bg-subtle rounded-sm overflow-hidden">
                    <div
                      className={`h-full rounded-sm ${
                        stat.category === 'create' ? 'bg-brass' : 'bg-[#64748b]'
                      }`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                  <div className="w-10 text-right font-mono text-xs tabular-nums text-ink shrink-0">
                    {stat.count}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <div className="lg:col-span-5 space-y-6">
          <section className="bg-surface border border-border-hairline rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-border-hairline">
              <h2 className="text-base font-semibold text-ink">Textures by category</h2>
              <p className="text-xs text-ink-muted font-mono tabular-nums">
                {totalTextures.toLocaleString()} PNG files · 14 animated (.mcmeta)
              </p>
            </div>
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-border-hairline bg-canvas text-ink-muted">
                  <th className="px-6 py-2.5 text-left font-medium">Folder</th>
                  <th className="px-4 py-2.5 text-right font-medium">Files</th>
                  <th className="px-6 py-2.5 text-right font-medium">Animated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-hairline font-mono tabular-nums">
                {TEXTURE_CATEGORY_STATS.map((row) => (
                  <tr key={row.category} className="hover:bg-canvas/50">
                    <td className="px-6 py-2 text-ink">{row.category}</td>
                    <td className="px-4 py-2 text-right text-ink">{row.count}</td>
                    <td className="px-6 py-2 text-right text-ink-muted">
                      {row.animated > 0 ? row.animated : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="bg-surface border border-border-hairline rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-border-hairline">
              <h2 className="text-base font-semibold text-ink">Data tags by namespace</h2>
            </div>
            <ul className="divide-y divide-border-hairline">
              {TAG_COUNTS.map((tag) => (
                <li key={tag.namespace} className="px-6 py-3 flex items-start justify-between gap-4">
                  <div className="space-y-0.5 min-w-0">
                    <div className="text-xs font-mono font-medium text-ink">
                      #{tag.namespace}
                    </div>
                    <p className="text-xs text-ink-secondary">{tag.note}</p>
                  </div>
                  <span className="font-mono text-xs tabular-nums font-medium text-ink shrink-0">
                    {tag.count}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
