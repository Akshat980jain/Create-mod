import { useEffect, useState } from 'react';
import {
  BookOpen,
  Download,
  FileCode2,
  LayoutGrid,
  Menu,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { OverviewView } from './components/OverviewView';
import { EnvironmentView } from './components/EnvironmentView';
import { FilesView } from './components/FilesView';
import { ReferenceView } from './components/ReferenceView';
import {
  generateScaffoldScript,
  getDefaultConfig,
  isConfigValid,
  validateConfig,
  type FabricProjectConfig,
  type TargetScope,
} from './utils/fabricGenerator';
import { downloadTextFile } from './utils/download';

type ViewTab = 'overview' | 'environment' | 'files' | 'reference';

const STORAGE_CONFIG_KEY = 'create_fabric_26_2_config_v1';
const STORAGE_PHASES_KEY = 'create_fabric_26_2_phases_v1';
const STORAGE_CHECKED_KEY = 'create_fabric_26_2_checked_v1';

const NAV_ITEMS: { id: ViewTab; label: string; icon: typeof LayoutGrid }[] = [
  { id: 'overview', label: 'Port Plan', icon: LayoutGrid },
  { id: 'environment', label: 'Environment', icon: SlidersHorizontal },
  { id: 'files', label: 'Project Files', icon: FileCode2 },
  { id: 'reference', label: 'Content Reference', icon: BookOpen },
];

function loadSavedConfig(): FabricProjectConfig {
  const defaults = getDefaultConfig();
  try {
    const raw = window.localStorage.getItem(STORAGE_CONFIG_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<FabricProjectConfig>;
    const merged = { ...defaults, ...parsed };
    return isConfigValid(validateConfig(merged)) ? merged : defaults;
  } catch {
    return defaults;
  }
}

function loadSavedList(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ViewTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [config, setConfig] = useState<FabricProjectConfig>(loadSavedConfig);
  const [completedPhases, setCompletedPhases] = useState<string[]>(() =>
    loadSavedList(STORAGE_PHASES_KEY)
  );
  const [checkedItems, setCheckedItems] = useState<string[]>(() =>
    loadSavedList(STORAGE_CHECKED_KEY)
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage quota issues
    }
  }, [config]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_PHASES_KEY, JSON.stringify(completedPhases));
    } catch {
      // Ignore
    }
  }, [completedPhases]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CHECKED_KEY, JSON.stringify(checkedItems));
    } catch {
      // Ignore
    }
  }, [checkedItems]);

  const handleTogglePhase = (phaseId: string) => {
    setCompletedPhases((prev) =>
      prev.includes(phaseId) ? prev.filter((id) => id !== phaseId) : [...prev, phaseId]
    );
  };

  const handleToggleCheckedItem = (itemId: string) => {
    setCheckedItems((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  };

  const handleSelectScope = (scope: TargetScope) => {
    setConfig((prev) => ({ ...prev, targetScope: scope }));
  };

  const handleResetConfig = () => {
    const defaults = getDefaultConfig();
    setConfig(defaults);
  };

  const handleNavigate = (tab: ViewTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const handleExportScaffold = () => {
    const script = generateScaffoldScript(config);
    downloadTextFile(
      `scaffold-${config.modId}.sh`,
      script,
      'text/x-shellscript;charset=utf-8'
    );
  };

  const currentNav = NAV_ITEMS.find((item) => item.id === activeTab)!;

  return (
    <div className="min-h-screen bg-canvas text-ink flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-surface border-r border-border-hairline sticky top-0 h-screen">
        <div className="h-16 px-6 border-b border-border-hairline flex items-center">
          <button
            type="button"
            onClick={() => handleNavigate('overview')}
            className="text-base font-bold tracking-tight text-ink whitespace-nowrap cursor-pointer"
          >
            Create Fabric 26.2
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1" aria-label="Workspace navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-brass-tint text-brass'
                    : 'text-ink-secondary hover:bg-canvas hover:text-ink'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-5 border-t border-border-hairline space-y-2 text-xs">
          <div className="text-ink-muted">Active mod target</div>
          <div className="font-mono font-medium text-ink truncate">{config.modId}</div>
          <div className="font-mono tabular-nums text-ink-secondary">
            MC {config.minecraftVersion} · Loader {config.loaderVersion}
          </div>
          <div className="text-ink-muted">
            {config.targetScope === 'full_port'
              ? 'Full custom port'
              : config.targetScope === 'dependency'
              ? 'Dependency only'
              : 'Addon on Create Fly'}
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-ink/30"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[80vw] bg-surface border-r border-border-hairline flex flex-col h-full z-10">
            <div className="h-14 px-5 border-b border-border-hairline flex items-center justify-between">
              <span className="text-sm font-bold text-ink">Create Fabric 26.2</span>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 text-ink-secondary hover:text-ink cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 p-4 space-y-1" aria-label="Mobile navigation">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-brass-tint text-brass'
                        : 'text-ink-secondary hover:bg-canvas hover:text-ink'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-surface border-b border-border-hairline px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-ink-secondary hover:text-ink cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-ink-muted hidden sm:inline whitespace-nowrap">
                {config.modId}
              </span>
              <span className="text-ink-muted hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-ink truncate">{currentNav.label}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportScaffold}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-brass hover:bg-brass-hover rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export Scaffold
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1280px] w-full mx-auto">
          {activeTab === 'overview' && (
            <OverviewView
              config={config}
              completedPhases={completedPhases}
              onTogglePhase={handleTogglePhase}
              onSelectScope={handleSelectScope}
              onNavigate={handleNavigate}
            />
          )}
          {activeTab === 'environment' && (
            <EnvironmentView
              config={config}
              onSaveConfig={setConfig}
              onResetConfig={handleResetConfig}
            />
          )}
          {activeTab === 'files' && <FilesView config={config} />}
          {activeTab === 'reference' && (
            <ReferenceView
              checkedItems={checkedItems}
              onToggleCheckedItem={handleToggleCheckedItem}
            />
          )}
        </main>
      </div>
    </div>
  );
}
