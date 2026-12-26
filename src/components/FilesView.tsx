import { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode, Terminal } from 'lucide-react';
import {
  generateProjectFiles,
  generateScaffoldScript,
  type FabricProjectConfig,
  type GeneratedFile,
} from '../utils/fabricGenerator';
import { copyToClipboard, downloadTextFile } from '../utils/download';

interface FilesViewProps {
  config: FabricProjectConfig;
}

const CATEGORY_LABELS: Record<'all' | GeneratedFile['category'], string> = {
  all: 'All files',
  config: 'Build & env',
  resources: 'Resources',
  source: 'Java source',
  ci: 'CI/CD',
  docs: 'Docs',
};

export function FilesView({ config }: FilesViewProps) {
  const files = useMemo(() => generateProjectFiles(config), [config]);
  const [categoryFilter, setCategoryFilter] = useState<'all' | GeneratedFile['category']>('all');
  const [selectedPath, setSelectedPath] = useState<string>(files[1]?.path ?? files[0].path);
  const [copiedKey, setCopiedKey] = useState<'file' | 'script' | null>(null);

  const filteredFiles =
    categoryFilter === 'all'
      ? files
      : files.filter((file) => file.category === categoryFilter);

  const activeFile =
    filteredFiles.find((file) => file.path === selectedPath) ??
    filteredFiles[0] ??
    files[0];

  const handleCopyFile = async () => {
    if (!activeFile) return;
    const ok = await copyToClipboard(activeFile.content);
    if (ok) {
      setCopiedKey('file');
      window.setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  const handleCopyScript = async () => {
    const script = generateScaffoldScript(config);
    const ok = await copyToClipboard(script);
    if (ok) {
      setCopiedKey('script');
      window.setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  const handleDownloadScript = () => {
    const script = generateScaffoldScript(config);
    downloadTextFile(`scaffold-${config.modId}.sh`, script, 'text/x-shellscript;charset=utf-8');
  };

  const lines = activeFile ? activeFile.content.replace(/\n$/, '').split('\n') : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Generated Project Files
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            Files synced to your current environment configuration and scaffolded inside the workspace at <span className="font-mono text-ink">/fabric-mod/</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyScript}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-ink bg-surface border border-border-hairline hover:border-ink-muted rounded-md transition-colors whitespace-nowrap cursor-pointer"
          >
            {copiedKey === 'script' ? (
              <Check className="w-3.5 h-3.5 text-[#15803d]" />
            ) : (
              <Terminal className="w-3.5 h-3.5" />
            )}
            {copiedKey === 'script' ? 'Script copied' : 'Copy scaffold script'}
          </button>
          <button
            type="button"
            onClick={handleDownloadScript}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-brass hover:bg-brass-hover rounded-md transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download .sh bundle
          </button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-subtle rounded-lg w-fit" role="tablist" aria-label="Filter project files">
        {(['all', 'config', 'resources', 'source', 'ci', 'docs'] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={categoryFilter === cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              categoryFilter === cat
                ? 'bg-surface text-ink shadow-sm'
                : 'text-ink-secondary hover:text-ink'
            }`}
          >
            {CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      {/* Explorer Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <nav
          aria-label="Project file list"
          className="lg:col-span-4 bg-surface border border-border-hairline rounded-lg overflow-hidden"
        >
          <div className="px-4 py-3 border-b border-border-hairline flex items-center justify-between text-xs text-ink-muted">
            <span className="font-mono">repo root &amp; fabric-mod/</span>
            <span className="font-mono tabular-nums">
              {filteredFiles.length} {filteredFiles.length === 1 ? 'file' : 'files'}
            </span>
          </div>
          <ul className="divide-y divide-border-hairline">
            {filteredFiles.map((file) => {
              const selected = activeFile?.path === file.path;
              return (
                <li key={file.path}>
                  <button
                    type="button"
                    onClick={() => setSelectedPath(file.path)}
                    className={`w-full text-left px-4 py-3 flex items-start gap-2.5 transition-colors cursor-pointer ${
                      selected
                        ? 'bg-brass-tint text-ink'
                        : 'hover:bg-canvas/70 text-ink-secondary'
                    }`}
                  >
                    <FileCode
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        selected ? 'text-brass' : 'text-ink-muted'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-ink truncate font-mono">
                        {file.label}
                      </div>
                      <div className="text-xs text-ink-muted truncate font-mono">
                        {file.path}
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <section className="lg:col-span-8 bg-surface border border-border-hairline rounded-lg overflow-hidden">
          {activeFile && (
            <>
              <div className="px-5 py-3.5 border-b border-border-hairline flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold font-mono text-ink truncate">
                    {activeFile.path === '.env.example' ||
                    activeFile.path === 'README.md' ||
                    activeFile.path.startsWith('.github/')
                      ? activeFile.path
                      : `fabric-mod/${activeFile.path}`}
                  </h2>
                  <p className="text-xs text-ink-muted font-mono tabular-nums">
                    {lines.length} lines · {activeFile.language}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleCopyFile}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-ink bg-subtle hover:bg-border-hairline rounded-md transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {copiedKey === 'file' ? (
                      <Check className="w-3.5 h-3.5 text-[#15803d]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copiedKey === 'file' ? 'Copied' : 'Copy file'}
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadTextFile(activeFile.label, activeFile.content)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-ink bg-subtle hover:bg-border-hairline rounded-md transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto bg-[#fafafa] max-h-[600px]">
                <table className="w-full text-xs font-mono leading-relaxed border-collapse">
                  <tbody>
                    {lines.map((line, index) => (
                      <tr key={index} className="hover:bg-canvas/80">
                        <td className="select-none text-right px-4 py-0.5 text-ink-muted border-r border-border-hairline w-12 tabular-nums align-top">
                          {index + 1}
                        </td>
                        <td className="px-4 py-0.5 text-ink whitespace-pre">
                          {line || ' '}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
