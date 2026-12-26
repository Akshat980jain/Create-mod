import { Check, Download, ArrowRight } from 'lucide-react';
import {
  DECISION_OPTIONS,
  INVENTORY_METRICS,
  MOD_METADATA_COMPARISON,
  NON_CARRYOVER_ITEMS,
  ROADMAP_PHASES,
  SOURCE_PDFS,
} from '../data/createReference';
import type { FabricProjectConfig, TargetScope } from '../utils/fabricGenerator';

interface OverviewViewProps {
  config: FabricProjectConfig;
  completedPhases: string[];
  onTogglePhase: (phaseId: string) => void;
  onSelectScope: (scope: TargetScope) => void;
  onNavigate: (tab: 'environment' | 'files' | 'reference') => void;
}

export function OverviewView({
  config,
  completedPhases,
  onTogglePhase,
  onSelectScope,
  onNavigate,
}: OverviewViewProps) {
  const progressCount = completedPhases.length;
  const progressPercent = Math.round((progressCount / ROADMAP_PHASES.length) * 100);

  return (
    <div className="space-y-8">
      {/* Intro & Core Decision */}
      <section className="bg-surface border border-border-hairline rounded-lg p-6 lg:p-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-border-hairline">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium text-ink-muted">
              Minecraft {config.minecraftVersion} · Fabric Loader {config.loaderVersion} · Reference Create 6.0.10
            </p>
            <h1 className="text-2xl lg:text-3xl font-semibold tracking-tight text-ink">
              Create Mod to Fabric 26.2 Port Workbench
            </h1>
            <p className="text-sm lg:text-base text-ink-secondary leading-relaxed">
              Scaffolded project files, configured environment variables, and the complete content inventory extracted from your attached port plan and Create 6.0.10 reference PDFs.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('environment')}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-brass hover:bg-brass-hover rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Configure Variables
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('files')}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-ink bg-subtle hover:bg-border-hairline rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Inspect Project Files
            </button>
          </div>
        </div>

        {/* Phase 0 Scope Selector */}
        <div className="pt-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-base font-semibold text-ink">01. Select integration scope</h2>
            <p className="text-xs text-ink-muted">
              Official Create has not shipped a Fabric 1.21.1+ build · Create Fly targets MC 26.2 natively
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch" role="radiogroup" aria-label="Integration scope">
            {DECISION_OPTIONS.map((option) => {
              const selected = config.targetScope === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onSelectScope(option.id)}
                  className={`text-left rounded-md border p-4 transition-colors flex flex-col justify-between gap-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass ${
                    selected
                      ? 'border-brass bg-brass-tint'
                      : 'border-border-hairline bg-surface hover:border-ink-muted'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2 text-xs">
                      <span
                        className={`min-w-0 leading-snug ${
                          selected ? 'font-semibold text-brass' : 'font-medium text-ink-muted'
                        }`}
                      >
                        {option.id === 'dependency'
                          ? 'Dependency Only'
                          : option.id === 'addon'
                          ? 'Addon · Recommended'
                          : 'Full Custom Port'}
                      </span>
                      <span className="font-mono text-ink-muted tabular-nums whitespace-nowrap shrink-0">
                        {option.effort}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-ink leading-snug">{option.goal}</p>
                    <p className="text-xs text-ink-secondary leading-relaxed">{option.bestPath}</p>
                  </div>
                  <div className="text-xs font-medium text-ink-secondary flex items-center gap-1.5">
                    {selected ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-brass" />
                        <span className="text-brass">Active project target</span>
                      </>
                    ) : (
                      <span>Select this path</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Extracted Content Inventory Strip */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-ink">02. Source inventory (Create 6.0.10)</h2>
          <button
            type="button"
            onClick={() => onNavigate('reference')}
            className="text-xs font-medium text-brass hover:text-brass-hover transition-colors whitespace-nowrap cursor-pointer"
          >
            Browse full reference
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px bg-border-hairline border border-border-hairline rounded-lg overflow-hidden">
          {INVENTORY_METRICS.map((metric) => (
            <div key={metric.label} className="bg-surface p-4 space-y-1">
              <div className="text-xs text-ink-muted">{metric.label}</div>
              <div className="text-xl font-semibold font-mono tabular-nums text-ink">
                {metric.value.toLocaleString()}
              </div>
              <div className="text-xs text-ink-secondary leading-snug">{metric.detail}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Phased Roadmap & Non-Carryover */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-surface border border-border-hairline rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-border-hairline flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-ink">03. Phased roadmap</h2>
              <p className="text-xs text-ink-muted">
                Showing notes for{' '}
                {config.targetScope === 'full_port' ? 'Full Custom Port' : 'Create Fly Addon'} mode
              </p>
            </div>
            <div className="text-right shrink-0">
              <div className="text-sm font-mono font-semibold tabular-nums text-ink">
                {progressCount}/{ROADMAP_PHASES.length} done
              </div>
              <div className="text-xs font-mono tabular-nums text-ink-muted">{progressPercent}%</div>
            </div>
          </div>

          <div className="h-1 bg-subtle w-full" aria-hidden="true">
            <div
              className="h-full bg-brass transition-transform duration-200 origin-left"
              style={{ transform: `scaleX(${progressPercent / 100})` }}
            />
          </div>

          <ul className="divide-y divide-border-hairline">
            {ROADMAP_PHASES.map((phase) => {
              const checked = completedPhases.includes(phase.id);
              const scopeNote =
                config.targetScope === 'full_port' ? phase.fullPortImpact : phase.addonImpact;
              return (
                <li key={phase.id} className="px-6 py-4 hover:bg-canvas/60 transition-colors">
                  <label className="flex items-start gap-3.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onTogglePhase(phase.id)}
                      className="mt-1 h-4 w-4 rounded border-ink-muted accent-[#9a6b26] cursor-pointer shrink-0"
                    />
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="text-xs font-mono text-ink-muted tabular-nums">
                          {phase.phase}
                        </span>
                        <span
                          className={`text-sm font-semibold ${
                            checked ? 'line-through text-ink-muted' : 'text-ink'
                          }`}
                        >
                          {phase.title}
                        </span>
                      </div>
                      <p className="text-xs text-ink-secondary leading-relaxed">{phase.summary}</p>
                      <p className="text-xs text-brass leading-relaxed">
                        {config.targetScope === 'full_port' ? 'Full port: ' : 'Addon path: '}
                        {scopeNote}
                      </p>
                    </div>
                  </label>
                </li>
              );
            })}
          </ul>
        </section>

        <div className="lg:col-span-5 space-y-6">
          {/* Non-Carryover Summary */}
          <section className="bg-surface border border-border-hairline rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-border-hairline">
              <h2 className="text-base font-semibold text-ink">04. What will not carry over</h2>
              <p className="text-xs text-ink-muted">Key constraints from the port plan</p>
            </div>
            <ul className="divide-y divide-border-hairline">
              {NON_CARRYOVER_ITEMS.map((item) => (
                <li key={item.title} className="px-6 py-3.5 space-y-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-medium text-ink">{item.title}</span>
                    <span
                      className={`text-xs font-medium shrink-0 ${
                        item.severity === 'Blocker'
                          ? 'text-[#b91c1c]'
                          : item.severity === 'Replace'
                          ? 'text-[#b45309]'
                          : 'text-ink-muted'
                      }`}
                    >
                      {item.severity}
                    </span>
                  </div>
                  <p className="text-xs text-ink-secondary leading-relaxed">{item.detail}</p>
                </li>
              ))}
            </ul>
          </section>

          {/* Attached Source Documents */}
          <section className="bg-surface border border-border-hairline rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-border-hairline">
              <h2 className="text-base font-semibold text-ink">05. Attached source PDFs</h2>
            </div>
            <ul className="divide-y divide-border-hairline">
              {SOURCE_PDFS.map((doc) => (
                <li
                  key={doc.filename}
                  className="px-6 py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink truncate">{doc.title}</p>
                    <p className="text-xs text-ink-muted font-mono tabular-nums">
                      {doc.pages} pages · {doc.compiled}
                    </p>
                  </div>
                  <a
                    href={doc.href}
                    download={doc.filename}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-ink bg-subtle hover:bg-border-hairline rounded-md transition-colors whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    PDF
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {/* Metadata Comparison Table */}
      <section className="bg-surface border border-border-hairline rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-border-hairline">
          <h2 className="text-base font-semibold text-ink">06. Source vs. target metadata</h2>
          <p className="text-xs text-ink-muted">
            NeoForge 1.21.1 Create jar compared to your Fabric {config.minecraftVersion} target
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-border-hairline bg-canvas text-xs font-medium text-ink-muted">
                <th className="px-6 py-3">Field</th>
                <th className="px-6 py-3">Source (create-1_21_1-6_0_10_1.jar)</th>
                <th className="px-6 py-3">Target (Fabric {config.minecraftVersion})</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-hairline">
              {MOD_METADATA_COMPARISON.map((row) => {
                const dynamicTarget =
                  row.field === 'Mod ID'
                    ? config.modId
                    : row.field === 'Mod Version'
                    ? `${config.modVersion}${
                        config.targetScope !== 'full_port'
                          ? ` (create-fly ${config.createFlyVersion})`
                          : ''
                      }`
                    : row.field === 'Mod Loader'
                    ? `Fabric Loader >=${config.loaderVersion}`
                    : row.field === 'Minecraft Version'
                    ? `${config.minecraftVersion} (Mojang mappings)`
                    : row.target;
                return (
                  <tr key={row.field} className="hover:bg-canvas/50 transition-colors">
                    <td className="px-6 py-3 font-medium text-ink whitespace-nowrap">
                      {row.field}
                    </td>
                    <td className="px-6 py-3 font-mono text-xs text-ink-secondary">
                      {row.source}
                    </td>
                    <td className="px-6 py-3 font-mono text-xs text-ink">
                      {dynamicTarget}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
