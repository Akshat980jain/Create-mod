import { useState, useEffect } from 'react';
import { Check, Copy, Download, RotateCcw } from 'lucide-react';
import {
  generateEnvExample,
  isConfigValid,
  validateConfig,
  type FabricProjectConfig,
  type DependencySource,
  type ModEnvironment,
  type TargetScope,
} from '../utils/fabricGenerator';
import { copyToClipboard, downloadTextFile } from '../utils/download';

interface EnvironmentViewProps {
  config: FabricProjectConfig;
  onSaveConfig: (next: FabricProjectConfig) => void;
  onResetConfig: () => void;
}

export function EnvironmentView({
  config,
  onSaveConfig,
  onResetConfig,
}: EnvironmentViewProps) {
  const [draft, setDraft] = useState<FabricProjectConfig>(config);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copied, setCopied] = useState(false);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    setDraft(config);
  }, [config]);

  const errors = validateConfig(draft);
  const valid = isConfigValid(errors);
  const envContent = generateEnvExample(draft);

  const updateField = <K extends keyof FabricProjectConfig>(
    key: K,
    value: FabricProjectConfig[K]
  ) => {
    setDraft((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'modId' && prev.archivesBaseName === prev.modId) {
        next.archivesBaseName = String(value);
      }
      return next;
    });
    setSavedNotice(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!valid) return;
    onSaveConfig(draft);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleCopyEnv = async () => {
    const ok = await copyToClipboard(envContent);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const showError = (key: keyof typeof errors) => (touched || draft[key as keyof FabricProjectConfig] !== config[key as keyof FabricProjectConfig]) ? errors[key] : undefined;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Environment Variables & Project Config
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            Configure mod metadata, Fabric 26.2 toolchain versions, and Create Fly dependency coordinates. Saving updates every generated project file and .env.example.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            onResetConfig();
            setTouched(false);
            setSavedNotice(false);
          }}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-ink-secondary bg-surface border border-border-hairline hover:border-ink-muted rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset defaults
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="xl:col-span-7 bg-surface border border-border-hairline rounded-lg divide-y divide-border-hairline"
        >
          {/* Section 1: Mod Identity */}
          <fieldset className="p-6 space-y-4">
            <legend className="text-sm font-semibold text-ink">Mod identity (fabric.mod.json)</legend>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="env-mod-id" className="block text-xs font-medium text-ink-secondary">
                  Mod ID (<span className="font-mono">VITE_MOD_ID</span>)
                </label>
                <input
                  id="env-mod-id"
                  type="text"
                  value={draft.modId}
                  onChange={(e) => updateField('modId', e.target.value)}
                  placeholder="your_create_addon"
                  aria-invalid={Boolean(showError('modId'))}
                  className="w-full px-3 py-2 text-sm font-mono bg-canvas border border-border-hairline rounded-md text-ink focus:outline-none focus:border-brass"
                />
                {showError('modId') && (
                  <p role="alert" className="text-xs text-[#b91c1c]">
                    {showError('modId')}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="env-mod-name" className="block text-xs font-medium text-ink-secondary">
                  Display name (<span className="font-mono">VITE_MOD_NAME</span>)
                </label>
                <input
                  id="env-mod-name"
                  type="text"
                  value={draft.modName}
                  onChange={(e) => updateField('modName', e.target.value)}
                  aria-invalid={Boolean(showError('modName'))}
                  className="w-full px-3 py-2 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:outline-none focus:border-brass"
                />
                {showError('modName') && (
                  <p role="alert" className="text-xs text-[#b91c1c]">
                    {showError('modName')}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="env-mod-version" className="block text-xs font-medium text-ink-secondary">
                  Version (<span className="font-mono">VITE_MOD_VERSION</span>)
                </label>
                <input
                  id="env-mod-version"
                  type="text"
                  value={draft.modVersion}
                  onChange={(e) => updateField('modVersion', e.target.value)}
                  aria-invalid={Boolean(showError('modVersion'))}
                  className="w-full px-3 py-2 text-sm font-mono bg-canvas border border-border-hairline rounded-md text-ink focus:outline-none focus:border-brass"
                />
                {showError('modVersion') && (
                  <p role="alert" className="text-xs text-[#b91c1c]">
                    {showError('modVersion')}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="env-license" className="block text-xs font-medium text-ink-secondary">
                  License (<span className="font-mono">VITE_MOD_LICENSE</span>)
                </label>
                <input
                  id="env-license"
                  type="text"
                  value={draft.license}
                  onChange={(e) => updateField('license', e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono bg-canvas border border-border-hairline rounded-md text-ink focus:outline-none focus:border-brass"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="env-description" className="block text-xs font-medium text-ink-secondary">
                Description (<span className="font-mono">VITE_MOD_DESCRIPTION</span>)
              </label>
              <input
                id="env-description"
                type="text"
                value={draft.modDescription}
                onChange={(e) => updateField('modDescription', e.target.value)}
                className="w-full px-3 py-2 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:outline-none focus:border-brass"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="env-authors" className="block text-xs font-medium text-ink-secondary">
                  Authors, comma-separated (<span className="font-mono">VITE_MOD_AUTHORS</span>)
                </label>
                <input
                  id="env-authors"
                  type="text"
                  value={draft.authors}
                  onChange={(e) => updateField('authors', e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:outline-none focus:border-brass"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="env-environment" className="block text-xs font-medium text-ink-secondary">
                  Environment (<span className="font-mono">VITE_MOD_ENVIRONMENT</span>)
                </label>
                <select
                  id="env-environment"
                  value={draft.environment}
                  onChange={(e) => updateField('environment', e.target.value as ModEnvironment)}
                  className="w-full px-3 py-2 text-sm font-mono bg-canvas border border-border-hairline rounded-md text-ink focus:outline-none focus:border-brass"
                >
                  <option value="*">* (client & server)</option>
                  <option value="client">client only</option>
                  <option value="server">server only</option>
                </select>
              </div>
            </div>
          </fieldset>

          {/* Section 2: Toolchain & Gradle */}
          <fieldset className="p-6 space-y-4">
            <legend className="text-sm font-semibold text-ink">Toolchain & Gradle (gradle.properties)</legend>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="env-scope" className="block text-xs font-medium text-ink-secondary">
                  Target scope
                </label>
                <select
                  id="env-scope"
                  value={draft.targetScope}
                  onChange={(e) => updateField('targetScope', e.target.value as TargetScope)}
                  className="w-full px-3 py-2 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:outline-none focus:border-brass"
                >
                  <option value="addon">Addon on Create Fly</option>
                  <option value="dependency">Dependency only</option>
                  <option value="full_port">Full custom port</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="env-mc" className="block text-xs font-medium text-ink-secondary">
                  Minecraft version
                </label>
                <input
                  id="env-mc"
                  type="text"
                  value={draft.minecraftVersion}
                  onChange={(e) => updateField('minecraftVersion', e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono bg-canvas border border-border-hairline rounded-md text-ink focus:outline-none focus:border-brass"
                />
                {showError('minecraftVersion') && (
                  <p role="alert" className="text-xs text-[#b91c1c]">
                    {showError('minecraftVersion')}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="env-loader" className="block text-xs font-medium text-ink-secondary">
                  Fabric Loader
                </label>
                <input
                  id="env-loader"
                  type="text"
                  value={draft.loaderVersion}
                  onChange={(e) => updateField('loaderVersion', e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono bg-canvas border border-border-hairline rounded-md text-ink focus:outline-none focus:border-brass"
                />
                {showError('loaderVersion') && (
                  <p role="alert" className="text-xs text-[#b91c1c]">
                    {showError('loaderVersion')}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="env-maven" className="block text-xs font-medium text-ink-secondary">
                  Maven group (<span className="font-mono">maven_group</span>)
                </label>
                <input
                  id="env-maven"
                  type="text"
                  value={draft.mavenGroup}
                  onChange={(e) => updateField('mavenGroup', e.target.value)}
                  aria-invalid={Boolean(showError('mavenGroup'))}
                  className="w-full px-3 py-2 text-sm font-mono bg-canvas border border-border-hairline rounded-md text-ink focus:outline-none focus:border-brass"
                />
                {showError('mavenGroup') && (
                  <p role="alert" className="text-xs text-[#b91c1c]">
                    {showError('mavenGroup')}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="env-archive" className="block text-xs font-medium text-ink-secondary">
                  Archives base name
                </label>
                <input
                  id="env-archive"
                  type="text"
                  value={draft.archivesBaseName}
                  onChange={(e) => updateField('archivesBaseName', e.target.value)}
                  aria-invalid={Boolean(showError('archivesBaseName'))}
                  className="w-full px-3 py-2 text-sm font-mono bg-canvas border border-border-hairline rounded-md text-ink focus:outline-none focus:border-brass"
                />
                {showError('archivesBaseName') && (
                  <p role="alert" className="text-xs text-[#b91c1c]">
                    {showError('archivesBaseName')}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.useMixins}
                  onChange={(e) => updateField('useMixins', e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded accent-[#9a6b26]"
                />
                <span className="text-xs text-ink-secondary">
                  Include <span className="font-mono text-ink">{draft.modId}.mixins.json</span>
                  <span className="block text-ink-muted">Only needed when patching Create Fly or vanilla classes</span>
                </span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.includeFabricApi}
                  onChange={(e) => updateField('includeFabricApi', e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded accent-[#9a6b26]"
                />
                <span className="text-xs text-ink-secondary">
                  Include optional Fabric API
                  <span className="block text-ink-muted">Create Fly itself does not require Fabric API</span>
                </span>
              </label>
            </div>

            {draft.includeFabricApi && (
              <div className="space-y-1.5 max-w-xs">
                <label htmlFor="env-fabric-api" className="block text-xs font-medium text-ink-secondary">
                  Fabric API version (<span className="font-mono">fabric_version</span>)
                </label>
                <input
                  id="env-fabric-api"
                  type="text"
                  value={draft.fabricApiVersion}
                  onChange={(e) => updateField('fabricApiVersion', e.target.value)}
                  placeholder="0.119.2+26.2"
                  className="w-full px-3 py-2 text-sm font-mono bg-canvas border border-border-hairline rounded-md text-ink focus:outline-none focus:border-brass"
                />
                {showError('fabricApiVersion') && (
                  <p role="alert" className="text-xs text-[#b91c1c]">
                    {showError('fabricApiVersion')}
                  </p>
                )}
              </div>
            )}
          </fieldset>

          {/* Section 3: Create Fly Dependency */}
          {draft.targetScope !== 'full_port' && (
            <fieldset className="p-6 space-y-4">
              <legend className="text-sm font-semibold text-ink">Create Fly dependency coordinates</legend>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="env-dep-source" className="block text-xs font-medium text-ink-secondary">
                    Maven repository
                  </label>
                  <select
                    id="env-dep-source"
                    value={draft.dependencySource}
                    onChange={(e) =>
                      updateField('dependencySource', e.target.value as DependencySource)
                    }
                    className="w-full px-3 py-2 text-sm bg-canvas border border-border-hairline rounded-md text-ink focus:outline-none focus:border-brass"
                  >
                    <option value="curseforge">CurseForge Maven (curse.maven)</option>
                    <option value="modrinth">Modrinth Maven (maven.modrinth)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="env-cf-version" className="block text-xs font-medium text-ink-secondary">
                    Create Fly version range
                  </label>
                  <input
                    id="env-cf-version"
                    type="text"
                    value={draft.createFlyVersion}
                    onChange={(e) => updateField('createFlyVersion', e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-canvas border border-border-hairline rounded-md text-ink focus:outline-none focus:border-brass"
                  />
                </div>
              </div>

              {draft.dependencySource === 'curseforge' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="env-cf-project" className="block text-xs font-medium text-ink-secondary">
                      CurseForge project ID
                    </label>
                    <input
                      id="env-cf-project"
                      type="text"
                      value={draft.createFlyProjectId}
                      onChange={(e) => updateField('createFlyProjectId', e.target.value)}
                      className="w-full px-3 py-2 text-sm font-mono bg-canvas border border-border-hairline rounded-md text-ink focus:outline-none focus:border-brass"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="env-cf-file" className="block text-xs font-medium text-ink-secondary">
                      CurseForge file ID (<span className="font-mono">VITE_CREATE_FLY_FILE_ID</span>)
                    </label>
                    <input
                      id="env-cf-file"
                      type="text"
                      value={draft.createFlyFileId}
                      onChange={(e) => updateField('createFlyFileId', e.target.value)}
                      className="w-full px-3 py-2 text-sm font-mono bg-canvas border border-border-hairline rounded-md text-ink focus:outline-none focus:border-brass"
                    />
                    {showError('createFlyFileId') && (
                      <p role="alert" className="text-xs text-[#b91c1c]">
                        {showError('createFlyFileId')}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5 max-w-xs">
                  <label htmlFor="env-modrinth-slug" className="block text-xs font-medium text-ink-secondary">
                    Modrinth project slug
                  </label>
                  <input
                    id="env-modrinth-slug"
                    type="text"
                    value={draft.modrinthSlug}
                    onChange={(e) => updateField('modrinthSlug', e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-canvas border border-border-hairline rounded-md text-ink focus:outline-none focus:border-brass"
                  />
                  {showError('modrinthSlug') && (
                    <p role="alert" className="text-xs text-[#b91c1c]">
                      {showError('modrinthSlug')}
                    </p>
                  )}
                </div>
              )}
            </fieldset>
          )}

          <div className="px-6 py-4 bg-canvas/60 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs">
              {!valid && touched ? (
                <span className="text-[#b91c1c] font-medium">
                  Fix highlighted fields before applying changes.
                </span>
              ) : savedNotice ? (
                <span className="text-[#15803d] font-medium inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5" />
                  Configuration saved and synced to project files.
                </span>
              ) : (
                <span className="text-ink-muted">
                  AI Studio keys (GEMINI_API_KEY, APP_URL) are preserved in .env.example.
                </span>
              )}
            </div>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-brass hover:bg-brass-hover rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Apply Configuration
            </button>
          </div>
        </form>

        {/* Live .env.example preview */}
        <aside className="xl:col-span-5 bg-surface border border-border-hairline rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-border-hairline flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-ink font-mono">.env.example</h2>
              <p className="text-xs text-ink-muted">Live template preview</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyEnv}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-ink bg-subtle hover:bg-border-hairline rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#15803d]" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={() => downloadTextFile('.env.example', envContent)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-ink bg-subtle hover:bg-border-hairline rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Save
              </button>
            </div>
          </div>
          <pre className="p-5 text-xs font-mono leading-relaxed text-ink overflow-x-auto bg-[#fafafa] max-h-[640px]">
            <code>{envContent}</code>
          </pre>
        </aside>
      </div>
    </div>
  );
}
