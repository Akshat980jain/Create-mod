export type TargetScope = 'dependency' | 'addon' | 'full_port';
export type DependencySource = 'curseforge' | 'modrinth';
export type ModEnvironment = '*' | 'client' | 'server';

export interface FabricProjectConfig {
  targetScope: TargetScope;
  modId: string;
  modName: string;
  modVersion: string;
  modDescription: string;
  authors: string;
  license: string;
  environment: ModEnvironment;
  homepage: string;
  sources: string;
  minecraftVersion: string;
  loaderVersion: string;
  includeFabricApi: boolean;
  fabricApiVersion: string;
  createFlyVersion: string;
  createFlyProjectId: string;
  createFlyFileId: string;
  modrinthSlug: string;
  dependencySource: DependencySource;
  mavenGroup: string;
  archivesBaseName: string;
  useMixins: boolean;
  javaVersion: '21' | '25';
}

export interface ValidationErrors {
  modId?: string;
  modName?: string;
  modVersion?: string;
  mavenGroup?: string;
  archivesBaseName?: string;
  minecraftVersion?: string;
  loaderVersion?: string;
  createFlyFileId?: string;
  modrinthSlug?: string;
  fabricApiVersion?: string;
}

export interface GeneratedFile {
  path: string;
  label: string;
  language: 'json' | 'properties' | 'gradle' | 'java' | 'env' | 'markdown' | 'yaml' | 'accesswidener';
  content: string;
  category: 'config' | 'resources' | 'source' | 'ci' | 'docs';
}

function readEnv(key: string, fallback: string): string {
  try {
    const meta = import.meta as unknown as { env?: Record<string, string | undefined> };
    const value = meta?.env?.[key];
    return typeof value === 'string' && value.length > 0 ? value : fallback;
  } catch {
    return fallback;
  }
}

export function getDefaultConfig(): FabricProjectConfig {
  const scopeRaw = readEnv('VITE_TARGET_SCOPE', 'addon');
  const targetScope: TargetScope =
    scopeRaw === 'dependency' || scopeRaw === 'full_port' ? scopeRaw : 'addon';

  const depRaw = readEnv('VITE_DEPENDENCY_SOURCE', 'curseforge');
  const dependencySource: DependencySource = depRaw === 'modrinth' ? 'modrinth' : 'curseforge';

  const envRaw = readEnv('VITE_MOD_ENVIRONMENT', '*');
  const environment: ModEnvironment =
    envRaw === 'client' || envRaw === 'server' ? envRaw : '*';

  const modId = readEnv('VITE_MOD_ID', 'your_create_addon');

  return {
    targetScope,
    modId,
    modName: readEnv('VITE_MOD_NAME', 'Create Addon'),
    modVersion: readEnv('VITE_MOD_VERSION', '0.1.0'),
    modDescription: readEnv(
      'VITE_MOD_DESCRIPTION',
      'Fabric 26.2 addon integrating with Create Fly kinetic networks and contraptions.'
    ),
    authors: readEnv('VITE_MOD_AUTHORS', 'you'),
    license: readEnv('VITE_MOD_LICENSE', 'MIT'),
    environment,
    homepage: readEnv('VITE_MOD_HOMEPAGE', ''),
    sources: readEnv('VITE_MOD_SOURCES', ''),
    minecraftVersion: readEnv('VITE_MINECRAFT_VERSION', '26.2'),
    loaderVersion: readEnv('VITE_LOADER_VERSION', '0.20.1'),
    includeFabricApi: readEnv('VITE_INCLUDE_FABRIC_API', 'false') === 'true',
    fabricApiVersion: readEnv('VITE_FABRIC_API_VERSION', ''),
    createFlyVersion: readEnv('VITE_CREATE_FLY_VERSION', '>=6.0.9'),
    createFlyProjectId: readEnv('VITE_CREATE_FLY_PROJECT_ID', '1346281'),
    createFlyFileId: readEnv('VITE_CREATE_FLY_FILE_ID', '10085321'),
    modrinthSlug: readEnv('VITE_MODRINTH_SLUG', 'create-fly'),
    dependencySource,
    mavenGroup: readEnv('VITE_MAVEN_GROUP', 'com.yourname'),
    archivesBaseName: readEnv('VITE_ARCHIVES_BASE_NAME', 'create-addon'),
    useMixins: readEnv('VITE_USE_MIXINS', 'true') !== 'false',
    javaVersion: '25',
  };
}

export function toPascalCase(id: string): string {
  const parts = id
    .replace(/[^a-zA-Z0-9_]+/g, '_')
    .split('_')
    .filter(Boolean);
  if (parts.length === 0) return 'CreateAddon';
  return parts
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join('');
}

export function validateConfig(config: FabricProjectConfig): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!/^[a-z][a-z0-9_]{1,63}$/.test(config.modId)) {
    errors.modId =
      'Must be 2-64 chars, start with a lowercase letter, and use only lowercase letters, numbers, or underscores.';
  }

  if (!config.modName.trim()) {
    errors.modName = 'Display name is required.';
  }

  if (!/^\d+\.\d+\.\d+([+-][0-9A-Za-z.-]+)?$/.test(config.modVersion.trim())) {
    errors.modVersion = 'Use semantic versioning (for example: 0.1.0 or 1.0.0-beta.1).';
  }

  if (!/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(config.mavenGroup.trim())) {
    errors.mavenGroup = 'Use a valid reverse-domain Java package (for example: com.yourname).';
  }

  if (!/^[a-z0-9_-]+$/.test(config.archivesBaseName.trim())) {
    errors.archivesBaseName = 'Use lowercase letters, numbers, underscores, or hyphens only.';
  }

  if (!config.minecraftVersion.trim()) {
    errors.minecraftVersion = 'Target Minecraft version is required (default: 26.2).';
  }

  if (!/^\d+\.\d+(\.\d+)?/.test(config.loaderVersion.trim())) {
    errors.loaderVersion = 'Enter a valid Fabric Loader version (for example: 0.20.1).';
  }

  if (config.includeFabricApi && !config.fabricApiVersion.trim()) {
    errors.fabricApiVersion = 'Provide a Fabric API version when Fabric API is enabled.';
  }

  if (
    config.targetScope === 'addon' &&
    config.dependencySource === 'curseforge' &&
    !config.createFlyFileId.trim()
  ) {
    errors.createFlyFileId = 'Provide a CurseForge file ID or placeholder.';
  }

  if (
    config.targetScope === 'addon' &&
    config.dependencySource === 'modrinth' &&
    !config.modrinthSlug.trim()
  ) {
    errors.modrinthSlug = 'Provide a Modrinth project slug.';
  }

  return errors;
}

export function isConfigValid(errors: ValidationErrors): boolean {
  return Object.keys(errors).length === 0;
}

export function generateEnvExample(config: FabricProjectConfig): string {
  const lines = [
    '# GEMINI_API_KEY: Required for Gemini AI API calls.',
    '# AI Studio automatically injects this at runtime from user secrets.',
    '# Users configure this via the Secrets panel in the AI Studio UI.',
    'GEMINI_API_KEY="MY_GEMINI_API_KEY"',
    '',
    '# APP_URL: The URL where this applet is hosted.',
    '# AI Studio automatically injects this at runtime with the Cloud Run service URL.',
    'APP_URL="MY_APP_URL"',
    '',
    '# ---------------------------------------------------------------------------',
    '# Fabric 26.2 / Create Fly Project Configuration',
    '# ---------------------------------------------------------------------------',
    `VITE_TARGET_SCOPE="${config.targetScope}"`,
    `VITE_MOD_ID="${config.modId}"`,
    `VITE_MOD_NAME="${config.modName}"`,
    `VITE_MOD_VERSION="${config.modVersion}"`,
    `VITE_MOD_DESCRIPTION="${config.modDescription.replace(/"/g, '\\"')}"`,
    `VITE_MOD_AUTHORS="${config.authors}"`,
    `VITE_MOD_LICENSE="${config.license}"`,
    `VITE_MOD_ENVIRONMENT="${config.environment}"`,
    `VITE_MOD_HOMEPAGE="${config.homepage}"`,
    `VITE_MOD_SOURCES="${config.sources}"`,
    '',
    '# Toolchain & Dependency Coordinates',
    `VITE_MINECRAFT_VERSION="${config.minecraftVersion}"`,
    `VITE_LOADER_VERSION="${config.loaderVersion}"`,
    `VITE_INCLUDE_FABRIC_API="${config.includeFabricApi ? 'true' : 'false'}"`,
    `VITE_FABRIC_API_VERSION="${config.fabricApiVersion}"`,
    `VITE_CREATE_FLY_VERSION="${config.createFlyVersion}"`,
    `VITE_CREATE_FLY_PROJECT_ID="${config.createFlyProjectId}"`,
    `VITE_CREATE_FLY_FILE_ID="${config.createFlyFileId}"`,
    `VITE_DEPENDENCY_SOURCE="${config.dependencySource}"`,
    `VITE_MODRINTH_SLUG="${config.modrinthSlug}"`,
    `VITE_MAVEN_GROUP="${config.mavenGroup}"`,
    `VITE_ARCHIVES_BASE_NAME="${config.archivesBaseName}"`,
    `VITE_USE_MIXINS="${config.useMixins ? 'true' : 'false'}"`,
  ];
  return lines.join('\n') + '\n';
}

export function generateGradleProperties(config: FabricProjectConfig): string {
  const lines = [
    '# Gradle JVM tuning',
    'org.gradle.jvmargs=-Xmx2G',
    'org.gradle.parallel=true',
    '',
    `# Fabric Properties (MC ${config.minecraftVersion} / Fabric Loader ${config.loaderVersion})`,
    `minecraft_version=${config.minecraftVersion}`,
    `loader_version=${config.loaderVersion}`,
    '',
    '# Optional: Create Fly itself does NOT require Fabric API',
    `fabric_version=${config.includeFabricApi ? config.fabricApiVersion : ''}`,
    '',
    '# Mod Properties',
    `mod_version=${config.modVersion}`,
    `maven_group=${config.mavenGroup}`,
    `archives_base_name=${config.archivesBaseName}`,
  ];

  if (config.targetScope !== 'full_port') {
    lines.push(
      '',
      '# Create Fly Dependency',
      `create_fly_version=${config.createFlyVersion}`,
      `create_fly_project_id=${config.createFlyProjectId}`,
      `create_fly_file_id=${config.createFlyFileId}`
    );
  }

  return lines.join('\n') + '\n';
}

export function generateSettingsGradle(config: FabricProjectConfig): string {
  return [
    'pluginManagement {',
    '    repositories {',
    '        maven {',
    "            name = 'Fabric'",
    "            url = 'https://maven.fabricmc.net/'",
    '        }',
    '        mavenCentral()',
    '        gradlePluginPortal()',
    '    }',
    '}',
    `rootProject.name = '${config.archivesBaseName}'`,
    '',
  ].join('\n');
}

export function generateBuildGradle(config: FabricProjectConfig): string {
  const depBlock =
    config.targetScope === 'full_port'
      ? `    // Full custom port mode: implement Create's kinetic network, contraptions,\n    // and Flywheel/Vanillin renderer natively against Fabric.`
      : config.dependencySource === 'curseforge'
      ? `    // Create Fly (CurseForge Maven coordinate — pin exact file ID for MC ${config.minecraftVersion})\n    implementation "curse.maven:create-fly-\${project.create_fly_project_id}:\${project.create_fly_file_id}"`
      : `    // Create Fly (Modrinth Maven coordinate — pin exact version for MC ${config.minecraftVersion})\n    implementation "maven.modrinth:${config.modrinthSlug}:\${project.create_fly_version}"`;

  const fabricApiBlock = config.includeFabricApi
    ? `    implementation "net.fabricmc.fabric-api:fabric-api:\${project.fabric_version}"`
    : `    // Optional: Only add Fabric API if your own code requires it (Create Fly does not).\n    if (project.findProperty('fabric_version')) {\n        implementation "net.fabricmc.fabric-api:fabric-api:\${project.fabric_version}"\n    }`;

  return `plugins {
    id 'net.fabricmc.fabric-loom' version '1.17-SNAPSHOT'
    id 'maven-publish'
}

version = project.mod_version
group = project.maven_group

base {
    archivesName = project.archives_base_name
}

repositories {
    maven {
        name = 'CurseMaven'
        url = 'https://cursemaven.com'
        content {
            includeGroup 'curse.maven'
        }
    }
    maven {
        name = 'Modrinth'
        url = 'https://api.modrinth.com/maven'
        content {
            includeGroup 'maven.modrinth'
        }
    }
    mavenCentral()
}

loom {
    splitEnvironmentSourceSets()${
      config.environment !== 'client'
        ? `\n    accessWidenerPath = file("src/main/resources/${config.modId}.accesswidener")`
        : ''
    }

    mods {
        "${config.modId}" {
            sourceSet sourceSets.main
            sourceSet sourceSets.client
        }
    }
}

dependencies {
    minecraft "com.mojang:minecraft:\${project.minecraft_version}"
    // Minecraft 26.1+ ships unobfuscated — no mappings block is required.
    implementation "net.fabricmc:fabric-loader:\${project.loader_version}"

${fabricApiBlock}

${depBlock}
}

processResources {
    inputs.property 'version', project.version
    inputs.property 'minecraft_version', project.minecraft_version
    inputs.property 'loader_version', project.loader_version${
      config.targetScope !== 'full_port'
        ? "\n    inputs.property 'create_fly_version', project.create_fly_version"
        : ''
    }

    filesMatching('fabric.mod.json') {
        expand(
            'version': project.version,
            'minecraft_version': project.minecraft_version,
            'loader_version': project.loader_version${
              config.targetScope !== 'full_port'
                ? ",\n            'create_fly_version': project.create_fly_version"
                : ''
            }
        )
    }
}

tasks.withType(JavaCompile).configureEach {
    it.options.release = ${config.javaVersion}
}

java {
    withSourcesJar()
    sourceCompatibility = JavaVersion.VERSION_${config.javaVersion}
    targetCompatibility = JavaVersion.VERSION_${config.javaVersion}
    toolchain {
        languageVersion = JavaLanguageVersion.of(${config.javaVersion})
    }
}

jar {
    from('LICENSE') {
        rename { "\${it}_\${project.base.archivesName.get()}" }
    }
}
`;
}

export function generateFabricModJson(config: FabricProjectConfig): string {
  const className = toPascalCase(config.modId);
  const packageBase = `${config.mavenGroup}.${config.modId}`;
  const authorsList = config.authors
    .split(',')
    .map((a) => a.trim())
    .filter(Boolean);

  const depends: Record<string, string> = {
    fabricloader: '>=${loader_version}',
    minecraft: '${minecraft_version}',
  };

  if (config.includeFabricApi) {
    depends['fabric-api'] = '*';
  }

  if (config.targetScope !== 'full_port') {
    depends['create-fly'] = '${create_fly_version}';
  }

  const obj: Record<string, unknown> = {
    schemaVersion: 1,
    id: config.modId,
    version: '${version}',
    name: config.modName,
    description: config.modDescription,
    authors: authorsList.length > 0 ? authorsList : ['you'],
    contact: {
      homepage: config.homepage,
      sources: config.sources,
    },
    license: config.license,
    icon: `assets/${config.modId}/icon.png`,
    environment: config.environment,
    entrypoints: {
      ...(config.environment !== 'client'
        ? { main: [`${packageBase}.${className}`] }
        : {}),
      ...(config.environment !== 'server'
        ? { client: [`${packageBase}.${className}Client`] }
        : {}),
    },
    ...(config.useMixins ? { mixins: [`${config.modId}.mixins.json`] } : {}),
    ...(config.environment !== 'client' ? { accessWidener: `${config.modId}.accesswidener` } : {}),
    depends,
    recommends: {},
    conflicts: {},
    breaks: {},
  };

  return JSON.stringify(obj, null, 2) + '\n';
}

export function generateMixinsJson(config: FabricProjectConfig): string {
  return (
    JSON.stringify(
      {
        required: true,
        minVersion: '0.8',
        package: `${config.mavenGroup}.${config.modId}.mixin`,
        compatibilityLevel: `JAVA_${config.javaVersion}`,
        mixins: [],
        client: [],
        injectors: {
          defaultRequire: 1,
        },
      },
      null,
      2
    ) + '\n'
  );
}

export function generateAccessWidener(): string {
  return [
    'accessWidener v2 official',
    '',
    'accessible class net/minecraft/world/item/CreativeModeTab$Output',
    '',
  ].join('\n');
}

export function generateMainJava(config: FabricProjectConfig): string {
  const className = toPascalCase(config.modId);
  const pkg = `${config.mavenGroup}.${config.modId}`;
  const modeNote =
    config.targetScope === 'full_port'
      ? '// Phase 5 / 7: Bootstrap kinetic network hooks and modular integrations.'
      : '// Phase 5 / 7: Detect Create Fly and wire modular integration hooks.';

  return `package ${pkg};

import ${pkg}.config.AddonConfig;
import ${pkg}.integration.BuilderVillagerIntegration;
import ${pkg}.integration.CreateFlyBridge;
import ${pkg}.integration.GolemKineticIntegration;
import ${pkg}.integration.VillagerGenderIntegration;
import ${pkg}.registry.ModBlocks;
import ${pkg}.registry.ModCreativeTabs;
import ${pkg}.registry.ModItems;
import net.fabricmc.api.ModInitializer;
import net.minecraft.resources.Identifier;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * Main Fabric entrypoint for ${config.modName} on Minecraft ${config.minecraftVersion}.
 * Uses vanilla Mojang registries directly so no Fabric API dependency is required.
 */
public class ${className} implements ModInitializer {
    public static final String MOD_ID = "${config.modId}";
    public static final Logger LOGGER = LoggerFactory.getLogger(MOD_ID);

    private static AddonConfig config;

    @Override
    public void onInitialize() {
        config = AddonConfig.load();
        LOGGER.info("Initializing {} on Fabric ${config.minecraftVersion} (golemKinetics={}, builderVillagers={}, villagerGender={}).",
                MOD_ID,
                config.enableGolemKinetics(),
                config.enableBuilderVillagers(),
                config.enableVillagerGenderCompat());

        // Phase 2: Register blocks, items, and creative mode tab
        ModBlocks.register();
        ModItems.register();
        ModCreativeTabs.register();

        ${modeNote}
        CreateFlyBridge.initialize();
        if (config.enableGolemKinetics()) {
            GolemKineticIntegration.register(config.golemStressCapacityPerUnit());
        }
        if (config.enableBuilderVillagers()) {
            BuilderVillagerIntegration.register();
        }
        if (config.enableVillagerGenderCompat()) {
            VillagerGenderIntegration.register();
        }

        LOGGER.info("{} initialized with {} registered kinetic hook provider(s).",
                MOD_ID, CreateFlyBridge.getProviderCount());
    }

    public static Identifier id(String path) {
        return Identifier.fromNamespaceAndPath(MOD_ID, path);
    }

    public static AddonConfig getConfig() {
        if (config == null) {
            config = AddonConfig.load();
        }
        return config;
    }
}
`;
}

export function generateClientJava(config: FabricProjectConfig): string {
  const className = toPascalCase(config.modId);
  const pkg = `${config.mavenGroup}.${config.modId}`;
  const clientLog =
    config.environment === 'client'
      ? `        // Client-only entrypoint initialized for ${config.modId}.`
      : `        ${className}.LOGGER.info("Initializing client hooks for {}.", ${className}.MOD_ID);`;

  return `package ${pkg};

import ${pkg}.client.AddonRenderHooks;
import net.fabricmc.api.ClientModInitializer;

/**
 * Client-only Fabric entrypoint for ${config.modName} on Minecraft ${config.minecraftVersion}.
 */
public class ${className}Client implements ClientModInitializer {
    @Override
    public void onInitializeClient() {
${clientLog}
        AddonRenderHooks.initialize();
    }
}
`;
}

function generateAddonRenderHooksJava(config: FabricProjectConfig): string {
  const className = toPascalCase(config.modId);
  const pkg = `${config.mavenGroup}.${config.modId}`;
  const hasMain = config.environment !== 'client';
  const imports = hasMain
    ? `import ${pkg}.${className};\nimport ${pkg}.integration.CreateFlyBridge;`
    : `import org.slf4j.Logger;\nimport org.slf4j.LoggerFactory;`;
  const loggerField = hasMain ? '' : `\n    private static final Logger LOGGER = LoggerFactory.getLogger("${config.modId}");`;
  const initBody = hasMain
    ? `        activeBackend = CreateFlyBridge.isCreateFlyLoaded()\n                ? RenderBackend.VANILLIN_INSTANCED\n                : RenderBackend.VANILLA_FALLBACK;\n        ${className}.LOGGER.info("Client render backend selected: {}", activeBackend);`
    : `        activeBackend = RenderBackend.VANILLA_FALLBACK;\n        LOGGER.info("Client render backend selected: {}", activeBackend);`;

  return `package ${pkg}.client;

${imports}

/**
 * Tracks client-side renderer backend selection. Create Fly bundles its own
 * Vanillin Flywheel port on Fabric ${config.minecraftVersion}.
 */
public final class AddonRenderHooks {
    public enum RenderBackend {
        VANILLIN_INSTANCED,
        VANILLA_FALLBACK
    }
${loggerField}
    private static RenderBackend activeBackend = RenderBackend.VANILLA_FALLBACK;

    private AddonRenderHooks() {}

    public static void initialize() {
${initBody}
    }

    public static RenderBackend getActiveBackend() {
        return activeBackend;
    }
}
`;
}

function generateAddonConfigJava(config: FabricProjectConfig): string {
  const className = toPascalCase(config.modId);
  const pkg = `${config.mavenGroup}.${config.modId}`;
  return `package ${pkg}.config;

import ${pkg}.${className};
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Properties;
import net.fabricmc.loader.api.FabricLoader;

/**
 * Lightweight properties-backed configuration stored in config/${config.modId}.properties.
 */
public final class AddonConfig {
    private static final String FILE_NAME = ${className}.MOD_ID + ".properties";

    private final boolean enableGolemKinetics;
    private final boolean enableBuilderVillagers;
    private final boolean enableVillagerGenderCompat;
    private final int golemStressCapacityPerUnit;
    private final float baseHubRpm;

    public AddonConfig(
            boolean enableGolemKinetics,
            boolean enableBuilderVillagers,
            boolean enableVillagerGenderCompat,
            int golemStressCapacityPerUnit,
            float baseHubRpm) {
        this.enableGolemKinetics = enableGolemKinetics;
        this.enableBuilderVillagers = enableBuilderVillagers;
        this.enableVillagerGenderCompat = enableVillagerGenderCompat;
        this.golemStressCapacityPerUnit = Math.max(16, golemStressCapacityPerUnit);
        this.baseHubRpm = Math.max(1.0f, baseHubRpm);
    }

    public static AddonConfig defaults() {
        return new AddonConfig(true, true, true, 256, 32.0f);
    }

    public static AddonConfig load() {
        Path configPath = FabricLoader.getInstance().getConfigDir().resolve(FILE_NAME);
        Properties props = new Properties();

        if (Files.exists(configPath)) {
            try (InputStream in = Files.newInputStream(configPath)) {
                props.load(in);
            } catch (IOException e) {
                ${className}.LOGGER.warn("Failed to read {}: {}", configPath, e.getMessage());
                return defaults();
            }
        }

        AddonConfig loaded = new AddonConfig(
                parseBoolean(props, "enable_golem_kinetics", true),
                parseBoolean(props, "enable_builder_villagers", true),
                parseBoolean(props, "enable_villager_gender_compat", true),
                parseInt(props, "golem_stress_capacity_per_unit", 256),
                parseFloat(props, "base_hub_rpm", 32.0f)
        );

        save(configPath, loaded);
        return loaded;
    }

    private static void save(Path configPath, AddonConfig config) {
        Properties props = new Properties();
        props.setProperty("enable_golem_kinetics", Boolean.toString(config.enableGolemKinetics));
        props.setProperty("enable_builder_villagers", Boolean.toString(config.enableBuilderVillagers));
        props.setProperty("enable_villager_gender_compat", Boolean.toString(config.enableVillagerGenderCompat));
        props.setProperty("golem_stress_capacity_per_unit", Integer.toString(config.golemStressCapacityPerUnit));
        props.setProperty("base_hub_rpm", Float.toString(config.baseHubRpm));

        try {
            Files.createDirectories(configPath.getParent());
            try (OutputStream out = Files.newOutputStream(configPath)) {
                props.store(out, "${config.modName} Configuration");
            }
        } catch (IOException e) {
            ${className}.LOGGER.warn("Failed to write {}: {}", configPath, e.getMessage());
        }
    }

    private static boolean parseBoolean(Properties props, String key, boolean fallback) {
        String raw = props.getProperty(key);
        return raw == null ? fallback : Boolean.parseBoolean(raw.trim());
    }

    private static int parseInt(Properties props, String key, int fallback) {
        String raw = props.getProperty(key);
        if (raw == null) return fallback;
        try {
            return Integer.parseInt(raw.trim());
        } catch (NumberFormatException e) {
            return fallback;
        }
    }

    private static float parseFloat(Properties props, String key, float fallback) {
        String raw = props.getProperty(key);
        if (raw == null) return fallback;
        try {
            return Float.parseFloat(raw.trim());
        } catch (NumberFormatException e) {
            return fallback;
        }
    }

    public boolean enableGolemKinetics() {
        return enableGolemKinetics;
    }

    public boolean enableBuilderVillagers() {
        return enableBuilderVillagers;
    }

    public boolean enableVillagerGenderCompat() {
        return enableVillagerGenderCompat;
    }

    public int golemStressCapacityPerUnit() {
        return golemStressCapacityPerUnit;
    }

    public float baseHubRpm() {
        return baseHubRpm;
    }
}
`;
}

function generateKineticHubBlockJava(config: FabricProjectConfig): string {
  const className = toPascalCase(config.modId);
  const pkg = `${config.mavenGroup}.${config.modId}`;
  return `package ${pkg}.block;

import ${pkg}.${className};
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.state.BlockBehaviour;

/**
 * Starter structural node designed to connect addon contraptions and villager
 * workstations to a Create Fly kinetic network.
 */
public class KineticHubBlock extends Block {
    public KineticHubBlock(BlockBehaviour.Properties properties) {
        super(properties);
    }

    public float getTargetRpm() {
        return ${className}.getConfig().baseHubRpm();
    }

    public int getStressImpactPerRpm() {
        return 4;
    }
}
`;
}

function generateGolemDynamoBlockJava(config: FabricProjectConfig): string {
  const className = toPascalCase(config.modId);
  const pkg = `${config.mavenGroup}.${config.modId}`;
  return `package ${pkg}.block;

import ${pkg}.${className};
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.state.BlockBehaviour;

/**
 * Casing block for golem-powered rotational generators described in Phase 7
 * of the Create Fabric ${config.minecraftVersion} port plan.
 */
public class GolemDynamoBlock extends Block {
    public GolemDynamoBlock(BlockBehaviour.Properties properties) {
        super(properties);
    }

    public int getBaseStressCapacity() {
        return ${className}.getConfig().golemStressCapacityPerUnit();
    }

    public int getMaxLinkedGolems() {
        return 4;
    }
}
`;
}

function generateModBlocksJava(config: FabricProjectConfig): string {
  const className = toPascalCase(config.modId);
  const pkg = `${config.mavenGroup}.${config.modId}`;
  return `package ${pkg}.registry;

import ${pkg}.${className};
import ${pkg}.block.GolemDynamoBlock;
import ${pkg}.block.KineticHubBlock;
import java.util.function.Function;
import net.minecraft.core.Registry;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.core.registries.Registries;
import net.minecraft.resources.Identifier;
import net.minecraft.resources.ResourceKey;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.SoundType;
import net.minecraft.world.level.block.state.BlockBehaviour;
import net.minecraft.world.level.material.MapColor;

/**
 * Phase 2 block registrations using Minecraft ${config.minecraftVersion} Identifier and Properties#setId.
 */
public final class ModBlocks {
    public static final Block KINETIC_HUB = registerBlock(
            "kinetic_hub",
            KineticHubBlock::new,
            BlockBehaviour.Properties.of()
                    .mapColor(MapColor.COLOR_GRAY)
                    .strength(3.0f, 6.0f)
                    .sound(SoundType.METAL)
                    .requiresCorrectToolForDrops()
    );

    public static final Block ANDESITE_GEAR_FRAME = registerBlock(
            "andesite_gear_frame",
            Block::new,
            BlockBehaviour.Properties.of()
                    .mapColor(MapColor.STONE)
                    .strength(2.5f, 5.0f)
                    .sound(SoundType.WOOD)
                    .requiresCorrectToolForDrops()
    );

    public static final Block GOLEM_DYNAMO_CASING = registerBlock(
            "golem_dynamo_casing",
            GolemDynamoBlock::new,
            BlockBehaviour.Properties.of()
                    .mapColor(MapColor.COLOR_ORANGE)
                    .strength(4.0f, 8.0f)
                    .sound(SoundType.COPPER)
                    .requiresCorrectToolForDrops()
    );

    private ModBlocks() {}

    private static Block registerBlock(
            String name,
            Function<BlockBehaviour.Properties, Block> factory,
            BlockBehaviour.Properties properties) {
        Identifier id = ${className}.id(name);
        ResourceKey<Block> key = ResourceKey.create(Registries.BLOCK, id);
        return Registry.register(BuiltInRegistries.BLOCK, key, factory.apply(properties.setId(key)));
    }

    public static void register() {
        ${className}.LOGGER.info("Registered addon blocks for {}.", ${className}.MOD_ID);
    }
}
`;
}

function generateModItemsJava(config: FabricProjectConfig): string {
  const className = toPascalCase(config.modId);
  const pkg = `${config.mavenGroup}.${config.modId}`;
  return `package ${pkg}.registry;

import ${pkg}.${className};
import java.util.function.Function;
import net.minecraft.core.Registry;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.core.registries.Registries;
import net.minecraft.resources.Identifier;
import net.minecraft.resources.ResourceKey;
import net.minecraft.world.item.BlockItem;
import net.minecraft.world.item.Item;
import net.minecraft.world.level.block.Block;

/**
 * Phase 2 item registrations using Minecraft ${config.minecraftVersion} Identifier, setId, and useBlockDescriptionPrefix.
 */
public final class ModItems {
    public static final Item KINETIC_HUB = registerBlockItem("kinetic_hub", ModBlocks.KINETIC_HUB);
    public static final Item ANDESITE_GEAR_FRAME = registerBlockItem("andesite_gear_frame", ModBlocks.ANDESITE_GEAR_FRAME);
    public static final Item GOLEM_DYNAMO_CASING = registerBlockItem("golem_dynamo_casing", ModBlocks.GOLEM_DYNAMO_CASING);

    public static final Item KINETIC_TOKEN = registerItem(
            "kinetic_token",
            Item::new,
            new Item.Properties().stacksTo(64)
    );

    public static final Item VILLAGER_BLUEPRINT = registerItem(
            "villager_blueprint",
            Item::new,
            new Item.Properties().stacksTo(16)
    );

    private ModItems() {}

    private static Item registerBlockItem(String name, Block block) {
        Identifier id = ${className}.id(name);
        ResourceKey<Item> key = ResourceKey.create(Registries.ITEM, id);
        Item.Properties properties = new Item.Properties()
                .useBlockDescriptionPrefix()
                .setId(key);
        return Registry.register(BuiltInRegistries.ITEM, key, new BlockItem(block, properties));
    }

    private static Item registerItem(
            String name,
            Function<Item.Properties, Item> factory,
            Item.Properties properties) {
        Identifier id = ${className}.id(name);
        ResourceKey<Item> key = ResourceKey.create(Registries.ITEM, id);
        return Registry.register(BuiltInRegistries.ITEM, key, factory.apply(properties.setId(key)));
    }

    public static void register() {
        ${className}.LOGGER.info("Registered addon items for {}.", ${className}.MOD_ID);
    }
}
`;
}

function generateModCreativeTabsJava(config: FabricProjectConfig): string {
  const className = toPascalCase(config.modId);
  const pkg = `${config.mavenGroup}.${config.modId}`;
  return `package ${pkg}.registry;

import ${pkg}.${className};
import net.minecraft.core.Registry;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.core.registries.Registries;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.ResourceKey;
import net.minecraft.world.item.CreativeModeTab;
import net.minecraft.world.item.ItemStack;

/**
 * Registers the addon's Creative Mode Tab directly with vanilla BuiltInRegistries
 * so Create Fly addons stay free of any hard Fabric API requirement.
 */
public final class ModCreativeTabs {
    public static final ResourceKey<CreativeModeTab> MAIN_TAB_KEY = ResourceKey.create(
            Registries.CREATIVE_MODE_TAB,
            ${className}.id("main")
    );

    public static final CreativeModeTab MAIN_TAB = Registry.register(
            BuiltInRegistries.CREATIVE_MODE_TAB,
            MAIN_TAB_KEY,
            CreativeModeTab.builder(CreativeModeTab.Row.TOP, 6)
                    .title(Component.translatable("itemGroup." + ${className}.MOD_ID + ".main"))
                    .icon(() -> new ItemStack(ModItems.KINETIC_HUB))
                    .displayItems((parameters, output) -> {
                        output.accept(ModItems.KINETIC_HUB);
                        output.accept(ModItems.ANDESITE_GEAR_FRAME);
                        output.accept(ModItems.GOLEM_DYNAMO_CASING);
                        output.accept(ModItems.KINETIC_TOKEN);
                        output.accept(ModItems.VILLAGER_BLUEPRINT);
                    })
                    .build()
    );

    private ModCreativeTabs() {}

    public static void register() {
        ${className}.LOGGER.info("Registered creative mode tab for {}.", ${className}.MOD_ID);
    }
}
`;
}

function generateKineticHookProviderJava(config: FabricProjectConfig): string {
  const pkg = `${config.mavenGroup}.${config.modId}`;
  return `package ${pkg}.integration;

import net.minecraft.resources.Identifier;

/**
 * Contract for addon subsystems (golem family, builder villagers, custom machines)
 * that expose stress capacity, RPM contribution, or contraption interaction hooks
 * to the Create Fly bridge.
 */
public interface KineticHookProvider {
    Identifier id();

    /** Stress units contributed (positive) or consumed (negative). */
    int stressContribution();

    /** Target rotational speed contribution in RPM. */
    float targetRpm();

    /** Called once when Create Fly availability is known. */
    void onBridgeReady(boolean createFlyLoaded);
}
`;
}

function generateCreateFlyBridgeJava(config: FabricProjectConfig): string {
  const className = toPascalCase(config.modId);
  const pkg = `${config.mavenGroup}.${config.modId}`;
  return `package ${pkg}.integration;

import ${pkg}.${className};
import java.util.Collection;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;
import net.fabricmc.loader.api.FabricLoader;
import net.minecraft.resources.Identifier;

/**
 * Runtime detection and hook registry for Create Fly (mod ID: "create-fly").
 * Isolates addon code from Create Fly's internal package layout until specific
 * API classes are pinned for the target Minecraft ${config.minecraftVersion} release.
 */
public final class CreateFlyBridge {
    public static final String CREATE_FLY_MOD_ID = "create-fly";

    private static final Map<Identifier, KineticHookProvider> PROVIDERS = new LinkedHashMap<>();
    private static boolean initialized;
    private static boolean createFlyLoaded;
    private static String createFlyVersion = "missing";

    private CreateFlyBridge() {}

    public static void initialize() {
        if (initialized) {
            return;
        }
        initialized = true;

        FabricLoader loader = FabricLoader.getInstance();
        createFlyLoaded = loader.isModLoaded(CREATE_FLY_MOD_ID);
        if (createFlyLoaded) {
            createFlyVersion = loader.getModContainer(CREATE_FLY_MOD_ID)
                    .map(container -> container.getMetadata().getVersion().getFriendlyString())
                    .orElse("unknown");
            ${className}.LOGGER.info("Detected Create Fly {} — native Fabric kinetic bridge active.", createFlyVersion);
        } else {
            ${className}.LOGGER.warn("Create Fly ({}) is not loaded — running in standalone fallback mode.", CREATE_FLY_MOD_ID);
        }
    }

    public static void registerProvider(KineticHookProvider provider) {
        if (!initialized) {
            initialize();
        }
        PROVIDERS.put(provider.id(), provider);
        provider.onBridgeReady(createFlyLoaded);
    }

    public static boolean isCreateFlyLoaded() {
        return createFlyLoaded;
    }

    public static String getCreateFlyVersion() {
        return createFlyVersion;
    }

    public static int getProviderCount() {
        return PROVIDERS.size();
    }

    public static Collection<KineticHookProvider> getProviders() {
        return Collections.unmodifiableCollection(PROVIDERS.values());
    }
}
`;
}

function generateGolemKineticIntegrationJava(config: FabricProjectConfig): string {
  const className = toPascalCase(config.modId);
  const pkg = `${config.mavenGroup}.${config.modId}`;
  return `package ${pkg}.integration;

import ${pkg}.${className};
import net.minecraft.resources.Identifier;

/**
 * Phase 7 integration: allows golem family entities to act as mechanical
 * power sources feeding linked Golem Dynamo blocks.
 */
public final class GolemKineticIntegration {
    public static final Identifier PROVIDER_ID = ${className}.id("golem_kinetic_source");

    private GolemKineticIntegration() {}

    public static void register(int stressCapacityPerUnit) {
        CreateFlyBridge.registerProvider(new KineticHookProvider() {
            @Override
            public Identifier id() {
                return PROVIDER_ID;
            }

            @Override
            public int stressContribution() {
                return stressCapacityPerUnit;
            }

            @Override
            public float targetRpm() {
                return 16.0f;
            }

            @Override
            public void onBridgeReady(boolean createFlyLoaded) {
                ${className}.LOGGER.info(
                        "Golem kinetic integration ready ({} SU/golem, createFly={}).",
                        stressCapacityPerUnit, createFlyLoaded);
            }
        });
    }
}
`;
}

function generateBuilderVillagerIntegrationJava(config: FabricProjectConfig): string {
  const className = toPascalCase(config.modId);
  const pkg = `${config.mavenGroup}.${config.modId}`;
  return `package ${pkg}.integration;

import ${pkg}.${className};
import net.minecraft.resources.Identifier;

/**
 * Phase 7 integration: hooks builder villagers into Create Fly contraption
 * stations and Villager Blueprint tasks.
 */
public final class BuilderVillagerIntegration {
    public static final Identifier PROVIDER_ID = ${className}.id("builder_villager_actor");

    private BuilderVillagerIntegration() {}

    public static void register() {
        CreateFlyBridge.registerProvider(new KineticHookProvider() {
            @Override
            public Identifier id() {
                return PROVIDER_ID;
            }

            @Override
            public int stressContribution() {
                return -32;
            }

            @Override
            public float targetRpm() {
                return 8.0f;
            }

            @Override
            public void onBridgeReady(boolean createFlyLoaded) {
                ${className}.LOGGER.info(
                        "Builder villager integration ready (blueprint hook registered, createFly={}).",
                        createFlyLoaded);
            }
        });
    }
}
`;
}

function generateVillagerGenderIntegrationJava(config: FabricProjectConfig): string {
  const className = toPascalCase(config.modId);
  const pkg = `${config.mavenGroup}.${config.modId}`;
  return `package ${pkg}.integration;

import ${pkg}.${className};

/**
 * Phase 7 integration: coordinates villager gender metadata with addon
 * builder villager AI and Create Fly seat/contraption attachment rules.
 */
public final class VillagerGenderIntegration {
    private static boolean active;

    private VillagerGenderIntegration() {}

    public static void register() {
        active = true;
        ${className}.LOGGER.info("Villager gender metadata compatibility hook initialized.");
    }

    public static boolean isActive() {
        return active;
    }
}
`;
}

export function generateLangJson(config: FabricProjectConfig): string {
  return (
    JSON.stringify(
      {
        [`itemGroup.${config.modId}.main`]: config.modName,
        [`block.${config.modId}.kinetic_hub`]: 'Kinetic Hub',
        [`block.${config.modId}.andesite_gear_frame`]: 'Andesite Gear Frame',
        [`block.${config.modId}.golem_dynamo_casing`]: 'Golem Dynamo Casing',
        [`item.${config.modId}.kinetic_token`]: 'Kinetic Token',
        [`item.${config.modId}.villager_blueprint`]: 'Villager Blueprint',
        [`advancement.${config.modId}.root.title`]: config.modName,
        [`advancement.${config.modId}.root.description`]:
          'Craft an Andesite Gear Frame to begin integrating with Create Fly.',
        [`advancement.${config.modId}.kinetic_hub.title`]: 'Connected Kinetics',
        [`advancement.${config.modId}.kinetic_hub.description`]:
          'Craft a Kinetic Hub to bridge addon blocks with Create Fly networks.',
      },
      null,
      2
    ) + '\n'
  );
}

function generateRootReadme(config: FabricProjectConfig): string {
  return `# ${config.modName} & Workbench

Complete Fabric ${config.minecraftVersion} mod project (\`fabric-mod/\`), GitHub Actions \`.jar\` build pipeline (\`.github/workflows/build-fabric-mod.yml\`), and interactive Create 6.0.10 reference workbench (\`src/\`).

## Repository Layout

- **\`fabric-mod/\`** — Fabric ${config.minecraftVersion} mod project (\`${config.modId}\`) targeting **Minecraft ${config.minecraftVersion}** and **Fabric Loader ${config.loaderVersion}+**${config.targetScope !== 'full_port' ? ' with **Create Fly** integration (no Fabric API required).' : '.'}
  - \`src/main/java/${config.mavenGroup.replace(/\./g, '/')}/${config.modId}/\` — Entrypoint, config loader, registries, starter blocks, Create Fly bridge, and Phase 7 integration modules.
  - \`src/client/java/${config.mavenGroup.replace(/\./g, '/')}/${config.modId}/\` — Client entrypoint and Vanillin/Flywheel compatibility render hook tracker.
  - \`src/main/resources/\` — \`fabric.mod.json\`, mixins config, \`en_us.json\`, blockstates, block/item models, item definitions, loot tables, crafting recipes, advancements, tags, and the Create 6.0.10 inventory manifest.
  - \`build.gradle\`, \`gradle.properties\`, \`settings.gradle\`, \`LICENSE\` — Gradle build configuration.
- **\`.github/workflows/build-fabric-mod.yml\`** — GitHub Actions CI/CD workflow compiling \`fabric-mod/\` into downloadable \`.jar\` artifacts (and GitHub Releases on \`v*\` tags).
- **\`src/\`** — React + Vite workbench UI for configuring mod coordinates, inspecting project files, and searching the Create 6.0.10 reference inventory.

## Getting Your Compiled \`.jar\` via GitHub Actions

1. Push **all** files in this repository to GitHub (not just \`README.md\`).
2. Set the exact Minecraft ${config.minecraftVersion} **Create Fly** CurseForge file ID in \`fabric-mod/gradle.properties\` or as a GitHub Actions variable named \`CREATE_FLY_FILE_ID\`.
3. Push to \`main\`/\`master\` (or run **Actions → Build Fabric Mod JAR → Run workflow**) and download the \`.jar\` from **Artifacts**.
4. Push a tag (for example \`git tag v${config.modVersion} && git push --tags\`) to publish a GitHub Release with the \`.jar\` attached.
`;
}

function generateLicenseText(config: FabricProjectConfig): string {
  const author = config.authors.trim() || 'you';
  return `MIT License

Copyright (c) 2026 ${author}

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`;
}

export function generateWorkflowYaml(config: FabricProjectConfig): string {
  const needsCurseForgeCheck =
    config.targetScope !== 'full_port' && config.dependencySource === 'curseforge';

  const checkStep = needsCurseForgeCheck
    ? `
      - name: Verify Create Fly dependency coordinate
        env:
          OVERRIDE_FILE_ID: \${{ vars.CREATE_FLY_FILE_ID }}
          OVERRIDE_VERSION: \${{ vars.CREATE_FLY_VERSION }}
        run: |
          if [ -z "\${OVERRIDE_FILE_ID}" ] && grep -q 'create_fly_file_id=REPLACE_WITH_' gradle.properties; then
            echo "::error::create_fly_file_id is still set to a placeholder."
            echo "Set the exact Minecraft ${config.minecraftVersion} Create Fly file ID (e.g., 10085321) in fabric-mod/gradle.properties OR add a GitHub Actions variable named CREATE_FLY_FILE_ID (Settings -> Secrets and variables -> Actions -> Variables)."
            exit 1
          fi
          echo "Using Create Fly dependency coordinate (override=\${OVERRIDE_FILE_ID:-none})."
`
    : '';

  const buildEnvBlock =
    config.targetScope !== 'full_port'
      ? `        env:
          OVERRIDE_FILE_ID: \${{ vars.CREATE_FLY_FILE_ID }}
          OVERRIDE_VERSION: \${{ vars.CREATE_FLY_VERSION }}
        run: |
          GRADLE_ARGS=(build --no-daemon --stacktrace)
${
  config.dependencySource === 'curseforge'
    ? `          if [ -n "\${OVERRIDE_FILE_ID}" ]; then
            GRADLE_ARGS+=("-Pcreate_fly_file_id=\${OVERRIDE_FILE_ID}")
          fi
`
    : ''
}          if [ -n "\${OVERRIDE_VERSION}" ]; then
            GRADLE_ARGS+=("-Pcreate_fly_version=\${OVERRIDE_VERSION}")
          fi

          if [ -f ./gradlew ]; then
            chmod +x ./gradlew
            ./gradlew "\${GRADLE_ARGS[@]}"
          else
            gradle "\${GRADLE_ARGS[@]}"
          fi`
      : `        run: |
          if [ -f ./gradlew ]; then
            chmod +x ./gradlew
            ./gradlew build --no-daemon --stacktrace
          else
            gradle build --no-daemon --stacktrace
          fi`;

  return `name: Build Fabric Mod JAR

on:
  push:
    branches: [main, master]
    tags: ['v*']
  pull_request:
    branches: [main, master]
  workflow_dispatch:

permissions:
  contents: read

concurrency:
  group: fabric-mod-\${{ github.workflow }}-\${{ github.ref }}
  cancel-in-progress: true

jobs:
  build:
    name: Compile & Package (.jar)
    runs-on: ubuntu-latest
    outputs:
      artifact_name: \${{ steps.meta.outputs.artifact_name }}
    defaults:
      run:
        working-directory: fabric-mod

    steps:
      - name: Checkout repository
        uses: actions/checkout@v5

      - name: Set up Java ${config.javaVersion} (Temurin)
        uses: actions/setup-java@v5
        with:
          distribution: temurin
          java-version: '${config.javaVersion}'

      - name: Set up Gradle
        uses: gradle/actions/setup-gradle@v5
        with:
          gradle-version: '9.5.1'
          cache-read-only: \${{ github.ref != 'refs/heads/main' && github.ref != 'refs/heads/master' }}
${checkStep}
      - name: Build mod JAR
${buildEnvBlock}

      - name: Resolve artifact name
        id: meta
        run: |
          BASE_NAME=\$(grep '^archives_base_name=' gradle.properties | cut -d= -f2- | tr -d '\\r')
          MOD_VERSION=\$(grep '^mod_version=' gradle.properties | cut -d= -f2- | tr -d '\\r')
          MC_VERSION=\$(grep '^minecraft_version=' gradle.properties | cut -d= -f2- | tr -d '\\r')
          echo "artifact_name=\${BASE_NAME}-\${MOD_VERSION}-fabric-\${MC_VERSION}" >> "\$GITHUB_OUTPUT"

      - name: List compiled JAR artifacts
        run: |
          echo "### Built JAR Artifacts" >> "$GITHUB_STEP_SUMMARY"
          echo "" >> "$GITHUB_STEP_SUMMARY"
          ls -lh build/libs/*.jar | awk '{print "- \`" $9 "\` (" $5 ")"}' >> "$GITHUB_STEP_SUMMARY"
          ls -lh build/libs/*.jar

      - name: Upload JAR artifacts
        uses: actions/upload-artifact@v6
        with:
          name: \${{ steps.meta.outputs.artifact_name }}
          path: |
            fabric-mod/build/libs/*.jar
          if-no-files-found: error
          retention-days: 30

  release:
    name: Publish GitHub Release
    needs: build
    if: startsWith(github.ref, 'refs/tags/v')
    runs-on: ubuntu-latest
    permissions:
      contents: write

    steps:
      - name: Download built JAR artifacts
        uses: actions/download-artifact@v7
        with:
          name: \${{ needs.build.outputs.artifact_name }}
          path: release-artifacts

      - name: Create GitHub Release with JARs
        uses: softprops/action-gh-release@v2
        with:
          generate_release_notes: true
          files: release-artifacts/*.jar
`;
}

function isRepoRootFile(path: string): boolean {
  return path === '.env.example' || path === 'README.md' || path.startsWith('.github/');
}

export function generateScaffoldScript(config: FabricProjectConfig): string {
  const files = generateProjectFiles(config);
  const lines = [
    '#!/usr/bin/env bash',
    'set -euo pipefail',
    `# Generated scaffold for ${config.modName} (${config.modId}) — Fabric ${config.minecraftVersion}`,
    '',
  ];

  for (const file of files) {
    const targetPath = isRepoRootFile(file.path) ? file.path : `fabric-mod/${file.path}`;
    const dir = targetPath.includes('/')
      ? targetPath.slice(0, targetPath.lastIndexOf('/'))
      : '';
    if (dir) {
      lines.push(`mkdir -p "${dir}"`);
    }
    lines.push(`cat <<'EOF' > "${targetPath}"`);
    lines.push(file.content.trimEnd());
    lines.push('EOF');
    lines.push('');
  }

  lines.push(`echo "Scaffolded ${config.modId} for Fabric ${config.minecraftVersion}."`);
  return lines.join('\n') + '\n';
}

function buildResourceFiles(config: FabricProjectConfig): GeneratedFile[] {
  const modId = config.modId;
  const blocks: Array<{ id: string; texture: string }> = [
    { id: 'kinetic_hub', texture: 'minecraft:block/iron_block' },
    { id: 'andesite_gear_frame', texture: 'minecraft:block/polished_andesite' },
    { id: 'golem_dynamo_casing', texture: 'minecraft:block/copper_block' },
  ];
  const standaloneItems: Array<{ id: string; texture: string }> = [
    { id: 'kinetic_token', texture: 'minecraft:item/amethyst_shard' },
    { id: 'villager_blueprint', texture: 'minecraft:item/paper' },
  ];

  const out: GeneratedFile[] = [
    {
      path: 'src/main/resources/fabric.mod.json',
      label: 'fabric.mod.json',
      language: 'json',
      category: 'resources',
      content: generateFabricModJson(config),
    },
  ];

  if (config.useMixins) {
    out.push({
      path: `src/main/resources/${modId}.mixins.json`,
      label: `${modId}.mixins.json`,
      language: 'json',
      category: 'resources',
      content: generateMixinsJson(config),
    });
  }

  if (config.environment !== 'client') {
    out.push({
      path: `src/main/resources/${modId}.accesswidener`,
      label: `${modId}.accesswidener`,
      language: 'accesswidener',
      category: 'resources',
      content: generateAccessWidener(),
    });
  }

  out.push({
    path: `src/main/resources/assets/${modId}/lang/en_us.json`,
    label: 'en_us.json',
    language: 'json',
    category: 'resources',
    content: generateLangJson(config),
  });

  for (const block of blocks) {
    out.push(
      {
        path: `src/main/resources/assets/${modId}/blockstates/${block.id}.json`,
        label: `blockstate/${block.id}.json`,
        language: 'json',
        category: 'resources',
        content:
          JSON.stringify(
            { variants: { '': { model: `${modId}:block/${block.id}` } } },
            null,
            2
          ) + '\n',
      },
      {
        path: `src/main/resources/assets/${modId}/models/block/${block.id}.json`,
        label: `models/block/${block.id}.json`,
        language: 'json',
        category: 'resources',
        content:
          JSON.stringify(
            {
              parent: 'minecraft:block/cube_all',
              textures: { all: block.texture },
            },
            null,
            2
          ) + '\n',
      },
      {
        path: `src/main/resources/assets/${modId}/items/${block.id}.json`,
        label: `items/${block.id}.json`,
        language: 'json',
        category: 'resources',
        content:
          JSON.stringify(
            {
              model: {
                type: 'minecraft:model',
                model: `${modId}:block/${block.id}`,
              },
            },
            null,
            2
          ) + '\n',
      },
      {
        path: `src/main/resources/data/${modId}/loot_table/blocks/${block.id}.json`,
        label: `loot/${block.id}.json`,
        language: 'json',
        category: 'resources',
        content:
          JSON.stringify(
            {
              type: 'minecraft:block',
              pools: [
                {
                  rolls: 1,
                  entries: [{ type: 'minecraft:item', name: `${modId}:${block.id}` }],
                  conditions: [{ condition: 'minecraft:survives_explosion' }],
                },
              ],
            },
            null,
            2
          ) + '\n',
      }
    );
  }

  for (const item of standaloneItems) {
    out.push(
      {
        path: `src/main/resources/assets/${modId}/items/${item.id}.json`,
        label: `items/${item.id}.json`,
        language: 'json',
        category: 'resources',
        content:
          JSON.stringify(
            {
              model: {
                type: 'minecraft:model',
                model: `${modId}:item/${item.id}`,
              },
            },
            null,
            2
          ) + '\n',
      },
      {
        path: `src/main/resources/assets/${modId}/models/item/${item.id}.json`,
        label: `models/item/${item.id}.json`,
        language: 'json',
        category: 'resources',
        content:
          JSON.stringify(
            {
              parent: 'minecraft:item/generated',
              textures: { layer0: item.texture },
            },
            null,
            2
          ) + '\n',
      }
    );
  }

  const blockIds = blocks.map((b) => `${modId}:${b.id}`);
  out.push(
    {
      path: `src/main/resources/data/${modId}/recipe/andesite_gear_frame.json`,
      label: 'recipe/andesite_gear_frame.json',
      language: 'json',
      category: 'resources',
      content:
        JSON.stringify(
          {
            type: 'minecraft:crafting_shaped',
            category: 'building',
            pattern: ['PSP', 'SAS', 'PSP'],
            key: {
              P: 'minecraft:polished_andesite',
              S: 'minecraft:stick',
              A: 'minecraft:iron_nugget',
            },
            result: { id: `${modId}:andesite_gear_frame`, count: 2 },
          },
          null,
          2
        ) + '\n',
    },
    {
      path: `src/main/resources/data/${modId}/recipe/kinetic_hub.json`,
      label: 'recipe/kinetic_hub.json',
      language: 'json',
      category: 'resources',
      content:
        JSON.stringify(
          {
            type: 'minecraft:crafting_shaped',
            category: 'redstone',
            pattern: ['IRI', 'RFR', 'IRI'],
            key: {
              I: 'minecraft:iron_ingot',
              R: 'minecraft:redstone',
              F: `${modId}:andesite_gear_frame`,
            },
            result: { id: `${modId}:kinetic_hub`, count: 1 },
          },
          null,
          2
        ) + '\n',
    },
    {
      path: `src/main/resources/data/${modId}/recipe/golem_dynamo_casing.json`,
      label: 'recipe/golem_dynamo_casing.json',
      language: 'json',
      category: 'resources',
      content:
        JSON.stringify(
          {
            type: 'minecraft:crafting_shaped',
            category: 'redstone',
            pattern: ['CGC', 'GFG', 'CGC'],
            key: {
              C: 'minecraft:copper_ingot',
              G: 'minecraft:gold_ingot',
              F: `${modId}:andesite_gear_frame`,
            },
            result: { id: `${modId}:golem_dynamo_casing`, count: 1 },
          },
          null,
          2
        ) + '\n',
    },
    {
      path: `src/main/resources/data/${modId}/recipe/kinetic_token.json`,
      label: 'recipe/kinetic_token.json',
      language: 'json',
      category: 'resources',
      content:
        JSON.stringify(
          {
            type: 'minecraft:crafting_shapeless',
            category: 'misc',
            ingredients: ['minecraft:iron_nugget', 'minecraft:amethyst_shard'],
            result: { id: `${modId}:kinetic_token`, count: 2 },
          },
          null,
          2
        ) + '\n',
    },
    {
      path: `src/main/resources/data/${modId}/recipe/villager_blueprint.json`,
      label: 'recipe/villager_blueprint.json',
      language: 'json',
      category: 'resources',
      content:
        JSON.stringify(
          {
            type: 'minecraft:crafting_shaped',
            category: 'misc',
            pattern: ['PPP', 'PTP', 'PPP'],
            key: {
              P: 'minecraft:paper',
              T: `${modId}:kinetic_token`,
            },
            result: { id: `${modId}:villager_blueprint`, count: 1 },
          },
          null,
          2
        ) + '\n',
    },
    {
      path: `src/main/resources/data/${modId}/tags/block/kinetic_addon.json`,
      label: 'tags/kinetic_addon.json',
      language: 'json',
      category: 'resources',
      content: JSON.stringify({ replace: false, values: blockIds }, null, 2) + '\n',
    },
    {
      path: 'src/main/resources/data/create/tags/block/wrench_pickup.json',
      label: 'tags/create/wrench_pickup.json',
      language: 'json',
      category: 'resources',
      content: JSON.stringify({ replace: false, values: blockIds }, null, 2) + '\n',
    },
    {
      path: 'src/main/resources/data/minecraft/tags/block/mineable/pickaxe.json',
      label: 'tags/mineable/pickaxe.json',
      language: 'json',
      category: 'resources',
      content: JSON.stringify({ replace: false, values: blockIds }, null, 2) + '\n',
    },
    {
      path: `src/main/resources/data/${modId}/advancement/root.json`,
      label: 'advancement/root.json',
      language: 'json',
      category: 'resources',
      content:
        JSON.stringify(
          {
            display: {
              icon: { id: `${modId}:andesite_gear_frame` },
              title: { translate: `advancement.${modId}.root.title` },
              description: { translate: `advancement.${modId}.root.description` },
              background: 'minecraft:textures/gui/advancements/backgrounds/stone.png',
              frame: 'task',
              show_toast: true,
              announce_to_chat: false,
              hidden: false,
            },
            criteria: {
              has_gear_frame: {
                trigger: 'minecraft:inventory_changed',
                conditions: { items: [{ items: `${modId}:andesite_gear_frame` }] },
              },
            },
            requirements: [['has_gear_frame']],
          },
          null,
          2
        ) + '\n',
    },
    {
      path: `src/main/resources/data/${modId}/advancement/kinetic_hub.json`,
      label: 'advancement/kinetic_hub.json',
      language: 'json',
      category: 'resources',
      content:
        JSON.stringify(
          {
            parent: `${modId}:root`,
            display: {
              icon: { id: `${modId}:kinetic_hub` },
              title: { translate: `advancement.${modId}.kinetic_hub.title` },
              description: { translate: `advancement.${modId}.kinetic_hub.description` },
              frame: 'task',
              show_toast: true,
              announce_to_chat: true,
              hidden: false,
            },
            criteria: {
              has_kinetic_hub: {
                trigger: 'minecraft:inventory_changed',
                conditions: { items: [{ items: `${modId}:kinetic_hub` }] },
              },
            },
            requirements: [['has_kinetic_hub']],
          },
          null,
          2
        ) + '\n',
    },
    {
      path: `src/main/resources/data/${modId}/reference/create_inventory_manifest.json`,
      label: 'create_inventory_manifest.json',
      language: 'json',
      category: 'resources',
      content:
        JSON.stringify(
          {
            source: {
              jar: 'create-1_21_1-6_0_10_1.jar',
              mod_id: 'create',
              version: '6.0.10',
              target_loader: 'fabric',
              target_loader_version: config.loaderVersion,
              target_minecraft: config.minecraftVersion,
            },
            counts: {
              blocks: 701,
              items: 204,
              entities: 9,
              fluids: 4,
              enchantments: 2,
              creative_tabs: 2,
              textures: 1293,
              models: 2762,
              blockstates: 643,
              sound_events: 79,
              sound_ogg_files: 38,
              particles: 13,
              ponder_topics: 86,
              recipes: 1884,
              loot_tables: 640,
              advancements: 1150,
              named_advancements: 102,
              worldgen_features: 6,
              gametest_structures: 67,
              damage_types: 9,
              neoforge_biome_modifiers: 3,
            },
          },
          null,
          2
        ) + '\n',
    }
  );

  return out;
}

export function generateProjectFiles(config: FabricProjectConfig): GeneratedFile[] {
  const className = toPascalCase(config.modId);
  const pkgPath = `${config.mavenGroup}.${config.modId}`.replace(/\./g, '/');

  const files: GeneratedFile[] = [
    {
      path: '.env.example',
      label: '.env.example',
      language: 'env',
      category: 'config',
      content: generateEnvExample(config),
    },
    {
      path: 'gradle.properties',
      label: 'gradle.properties',
      language: 'properties',
      category: 'config',
      content: generateGradleProperties(config),
    },
    {
      path: 'build.gradle',
      label: 'build.gradle',
      language: 'gradle',
      category: 'config',
      content: generateBuildGradle(config),
    },
    {
      path: 'settings.gradle',
      label: 'settings.gradle',
      language: 'gradle',
      category: 'config',
      content: generateSettingsGradle(config),
    },
    ...buildResourceFiles(config),
  ];

  if (config.environment !== 'client') {
    files.push(
      {
        path: `src/main/java/${pkgPath}/${className}.java`,
        label: `${className}.java`,
        language: 'java',
        category: 'source',
        content: generateMainJava(config),
      },
      {
        path: `src/main/java/${pkgPath}/config/AddonConfig.java`,
        label: 'AddonConfig.java',
        language: 'java',
        category: 'source',
        content: generateAddonConfigJava(config),
      },
      {
        path: `src/main/java/${pkgPath}/block/KineticHubBlock.java`,
        label: 'KineticHubBlock.java',
        language: 'java',
        category: 'source',
        content: generateKineticHubBlockJava(config),
      },
      {
        path: `src/main/java/${pkgPath}/block/GolemDynamoBlock.java`,
        label: 'GolemDynamoBlock.java',
        language: 'java',
        category: 'source',
        content: generateGolemDynamoBlockJava(config),
      },
      {
        path: `src/main/java/${pkgPath}/registry/ModBlocks.java`,
        label: 'ModBlocks.java',
        language: 'java',
        category: 'source',
        content: generateModBlocksJava(config),
      },
      {
        path: `src/main/java/${pkgPath}/registry/ModItems.java`,
        label: 'ModItems.java',
        language: 'java',
        category: 'source',
        content: generateModItemsJava(config),
      },
      {
        path: `src/main/java/${pkgPath}/registry/ModCreativeTabs.java`,
        label: 'ModCreativeTabs.java',
        language: 'java',
        category: 'source',
        content: generateModCreativeTabsJava(config),
      },
      {
        path: `src/main/java/${pkgPath}/integration/KineticHookProvider.java`,
        label: 'KineticHookProvider.java',
        language: 'java',
        category: 'source',
        content: generateKineticHookProviderJava(config),
      },
      {
        path: `src/main/java/${pkgPath}/integration/CreateFlyBridge.java`,
        label: 'CreateFlyBridge.java',
        language: 'java',
        category: 'source',
        content: generateCreateFlyBridgeJava(config),
      },
      {
        path: `src/main/java/${pkgPath}/integration/GolemKineticIntegration.java`,
        label: 'GolemKineticIntegration.java',
        language: 'java',
        category: 'source',
        content: generateGolemKineticIntegrationJava(config),
      },
      {
        path: `src/main/java/${pkgPath}/integration/BuilderVillagerIntegration.java`,
        label: 'BuilderVillagerIntegration.java',
        language: 'java',
        category: 'source',
        content: generateBuilderVillagerIntegrationJava(config),
      },
      {
        path: `src/main/java/${pkgPath}/integration/VillagerGenderIntegration.java`,
        label: 'VillagerGenderIntegration.java',
        language: 'java',
        category: 'source',
        content: generateVillagerGenderIntegrationJava(config),
      }
    );
  }

  if (config.environment !== 'server') {
    files.push(
      {
        path: `src/client/java/${pkgPath}/${className}Client.java`,
        label: `${className}Client.java`,
        language: 'java',
        category: 'source',
        content: generateClientJava(config),
      },
      {
        path: `src/client/java/${pkgPath}/client/AddonRenderHooks.java`,
        label: 'AddonRenderHooks.java',
        language: 'java',
        category: 'source',
        content: generateAddonRenderHooksJava(config),
      }
    );
  }

  files.push(
    {
      path: '.github/workflows/build-fabric-mod.yml',
      label: 'build-fabric-mod.yml',
      language: 'yaml',
      category: 'ci',
      content: generateWorkflowYaml(config),
    },
    {
      path: 'README.md',
      label: 'README.md',
      language: 'markdown',
      category: 'docs',
      content: generateRootReadme(config),
    },
    {
      path: 'LICENSE',
      label: 'LICENSE',
      language: 'markdown',
      category: 'docs',
      content: generateLicenseText(config),
    }
  );

  return files;
}

