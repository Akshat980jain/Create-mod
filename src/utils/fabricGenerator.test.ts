import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getDefaultConfig,
  validateConfig,
  isConfigValid,
  toPascalCase,
  generateFabricModJson,
  generateGradleProperties,
  generateBuildGradle,
  generateEnvExample,
  generateWorkflowYaml,
  generateProjectFiles,
  generateScaffoldScript,
} from './fabricGenerator';
import {
  RECIPE_TYPE_STATS,
  REFERENCE_CATALOG,
  TEXTURE_CATEGORY_STATS,
  getReferenceKey,
} from '../data/createReference';

test('toPascalCase converts snake_case mod IDs to valid Java class names', () => {
  assert.equal(toPascalCase('your_create_addon'), 'YourCreateAddon');
  assert.equal(toPascalCase('golem_kinetics'), 'GolemKinetics');
  assert.equal(toPascalCase('a'), 'A');
});

test('validateConfig accepts the default configuration', () => {
  const config = getDefaultConfig();
  const errors = validateConfig(config);
  assert.equal(isConfigValid(errors), true);
});

test('validateConfig rejects invalid modId, semver, and mavenGroup', () => {
  const bad = {
    ...getDefaultConfig(),
    modId: 'Bad ID!',
    modVersion: 'not-semver',
    mavenGroup: 'InvalidGroup',
  };
  const errors = validateConfig(bad);
  assert.ok(errors.modId);
  assert.ok(errors.modVersion);
  assert.ok(errors.mavenGroup);
  assert.equal(isConfigValid(errors), false);
});

test('validateConfig requires Fabric API version when enabled', () => {
  const config = {
    ...getDefaultConfig(),
    includeFabricApi: true,
    fabricApiVersion: '',
  };
  const errors = validateConfig(config);
  assert.ok(errors.fabricApiVersion);
});

test('generateFabricModJson includes Create Fly dependency in addon mode and omits it in full_port mode', () => {
  const addonJson = JSON.parse(
    generateFabricModJson({
      ...getDefaultConfig(),
      modId: 'golem_kinetics',
      targetScope: 'addon',
      useMixins: true,
    })
  );
  assert.equal(addonJson.schemaVersion, 1);
  assert.equal(addonJson.id, 'golem_kinetics');
  assert.ok(addonJson.depends['create-fly']);
  assert.equal(addonJson.version, '${version}');
  assert.equal(addonJson.depends.fabricloader, '>=${loader_version}');
  assert.equal(addonJson.depends.minecraft, '${minecraft_version}');
  assert.equal(addonJson.depends['create-fly'], '${create_fly_version}');
  assert.deepEqual(addonJson.mixins, ['golem_kinetics.mixins.json']);
  assert.equal(addonJson.accessWidener, 'golem_kinetics.accesswidener');
  assert.deepEqual(addonJson.entrypoints.main, ['com.yourname.golem_kinetics.GolemKinetics']);

  const fullPortJson = JSON.parse(
    generateFabricModJson({
      ...getDefaultConfig(),
      targetScope: 'full_port',
      useMixins: false,
    })
  );
  assert.equal(fullPortJson.depends['create-fly'], undefined);
  assert.equal(fullPortJson.mixins, undefined);
});

test('generateGradleProperties and generateBuildGradle reflect custom coordinates', () => {
  const config = {
    ...getDefaultConfig(),
    modId: 'builder_villagers',
    archivesBaseName: 'builder_villagers',
    minecraftVersion: '26.2',
    loaderVersion: '0.20.1',
    createFlyFileId: '7654321',
    dependencySource: 'curseforge' as const,
  };
  const props = generateGradleProperties(config);
  assert.match(props, /minecraft_version=26\.2/);
  assert.match(props, /loader_version=0\.20\.1/);
  assert.match(props, /create_fly_file_id=7654321/);
  assert.match(props, /archives_base_name=builder_villagers/);

  const gradle = generateBuildGradle(config);
  assert.match(gradle, /id 'net\.fabricmc\.fabric-loom' version '1\.17-SNAPSHOT'/);
  assert.match(gradle, /accessWidenerPath = file\("src\/main\/resources\/builder_villagers\.accesswidener"\)/);
  assert.equal(gradle.includes('officialMojangMappings'), false);
  assert.match(gradle, /implementation "curse\.maven:create-fly-/);
  assert.equal(gradle.includes('\\${'), false);

  const modrinthGradle = generateBuildGradle({
    ...config,
    dependencySource: 'modrinth',
    modrinthSlug: 'create-fly',
  });
  assert.match(modrinthGradle, /maven\.modrinth:create-fly:/);
  assert.equal(modrinthGradle.includes('\\${'), false);
});

test('generateEnvExample preserves AI Studio vars and writes Fabric VITE_ vars', () => {
  const env = generateEnvExample({
    ...getDefaultConfig(),
    modId: 'golem_kinetics',
    createFlyFileId: '7654321',
  });
  assert.match(env, /GEMINI_API_KEY=/);
  assert.match(env, /APP_URL=/);
  assert.match(env, /VITE_MOD_ID="golem_kinetics"/);
  assert.match(env, /VITE_CREATE_FLY_FILE_ID="7654321"/);
});

test('generateProjectFiles respects environment=client and useMixins=false', () => {
  const files = generateProjectFiles({
    ...getDefaultConfig(),
    environment: 'client',
    useMixins: false,
  });
  const paths = files.map((f) => f.path);
  assert.equal(paths.some((p) => p.endsWith('mixins.json')), false);
  assert.equal(paths.some((p) => p.endsWith('.accesswidener')), false);
  assert.equal(paths.some((p) => p.startsWith('src/main/java/')), false);
  assert.equal(paths.some((p) => p.startsWith('src/client/java/')), true);

  const clientModJson = JSON.parse(
    generateFabricModJson({
      ...getDefaultConfig(),
      environment: 'client',
    })
  );
  assert.equal(clientModJson.accessWidener, undefined);
  const clientGradle = generateBuildGradle({
    ...getDefaultConfig(),
    environment: 'client',
  });
  assert.equal(clientGradle.includes('accessWidenerPath'), false);
});

test('generateScaffoldScript wraps every generated file into a bash script', () => {
  const config = getDefaultConfig();
  const script = generateScaffoldScript(config);
  assert.match(script, /# Generated scaffold/);
  assert.match(script, /fabric\.mod\.json/);
  assert.match(script, /gradle\.properties/);
  assert.match(script, /build\.gradle/);
});

test('reference dataset totals match extracted Create 6.0.10 PDF counts', () => {
  const recipeTotal = RECIPE_TYPE_STATS.reduce((sum, r) => sum + r.count, 0);
  const textureTotal = TEXTURE_CATEGORY_STATS.reduce((sum, t) => sum + t.count, 0);
  assert.equal(recipeTotal, 1884);
  assert.equal(textureTotal, 1293);
});

test('REFERENCE_CATALOG composite category:id keys are strictly unique', () => {
  const keys = REFERENCE_CATALOG.map(getReferenceKey);
  assert.equal(new Set(keys).size, REFERENCE_CATALOG.length);
  assert.ok(keys.includes('block:create:mechanical_saw'));
  assert.ok(keys.includes('damage_type:create:mechanical_saw'));
  assert.ok(keys.includes('item:create:super_glue'));
  assert.ok(keys.includes('entity:create:super_glue'));
});

test('generateWorkflowYaml emits valid GitHub Actions pipeline with JAR artifact upload and tag release', () => {
  const addonYaml = generateWorkflowYaml({
    ...getDefaultConfig(),
    archivesBaseName: 'golem_kinetics',
    minecraftVersion: '26.2',
    javaVersion: '21',
    targetScope: 'addon',
    dependencySource: 'curseforge',
  });
  assert.match(addonYaml, /name: Build Fabric Mod JAR/);
  assert.match(addonYaml, /working-directory: fabric-mod/);
  assert.match(addonYaml, /actions\/checkout@v5/);
  assert.match(addonYaml, /actions\/setup-java@v5/);
  assert.match(addonYaml, /gradle\/actions\/setup-gradle@v5/);
  assert.match(addonYaml, /gradle-version: '9\.5\.1'/);
  assert.match(addonYaml, /java-version: '21'/);
  assert.match(addonYaml, /actions\/upload-artifact@v6/);
  assert.match(addonYaml, /actions\/download-artifact@v7/);
  assert.match(addonYaml, /artifact_name: \$\{\{ steps\.meta\.outputs\.artifact_name \}\}/);
  assert.match(addonYaml, /name: \$\{\{ steps\.meta\.outputs\.artifact_name \}\}/);
  assert.match(addonYaml, /name: \$\{\{ needs\.build\.outputs\.artifact_name \}\}/);
  assert.match(addonYaml, /echo "artifact_name=\$\{BASE_NAME\}-\$\{MOD_VERSION\}-fabric-\$\{MC_VERSION\}"/);
  assert.equal(addonYaml.includes('${{ github.sha }}'), false);
  assert.match(addonYaml, /fabric-mod\/build\/libs\/\*\.jar/);
  assert.match(addonYaml, /softprops\/action-gh-release@v2/);
  assert.match(addonYaml, /create_fly_file_id=REPLACE_WITH_/);
  assert.match(addonYaml, /OVERRIDE_FILE_ID: \$\{\{ vars\.CREATE_FLY_FILE_ID \}\}/);
  assert.match(addonYaml, /if: startsWith\(github\.ref, 'refs\/tags\/v'\)/);

  const fullPortYaml = generateWorkflowYaml({
    ...getDefaultConfig(),
    targetScope: 'full_port',
    javaVersion: '25',
  });
  assert.match(fullPortYaml, /java-version: '25'/);
  assert.equal(fullPortYaml.includes('create_fly_file_id=REPLACE_WITH_'), false);

  const files = generateProjectFiles(getDefaultConfig());
  assert.ok(files.some((f) => f.path === '.github/workflows/build-fabric-mod.yml' && f.category === 'ci'));

  const script = generateScaffoldScript(getDefaultConfig());
  assert.match(script, /mkdir -p "\.github\/workflows"/);
  assert.match(script, /cat <<'EOF' > "\.github\/workflows\/build-fabric-mod\.yml"/);
  assert.equal(script.includes('fabric-mod/.github/'), false);
});

test('generateProjectFiles includes all 14 Java classes, assets/data JSON, README.md, and LICENSE', () => {
  const files = generateProjectFiles(getDefaultConfig());
  const javaFiles = files.filter((f) => f.category === 'source');
  assert.equal(javaFiles.length, 14);
  assert.ok(javaFiles.some((f) => f.path.endsWith('/registry/ModBlocks.java')));
  assert.ok(javaFiles.some((f) => f.path.endsWith('/registry/ModItems.java')));
  assert.ok(javaFiles.some((f) => f.path.endsWith('/registry/ModCreativeTabs.java')));
  assert.ok(javaFiles.some((f) => f.path.endsWith('/integration/CreateFlyBridge.java')));
  assert.ok(javaFiles.some((f) => f.path.endsWith('/integration/GolemKineticIntegration.java')));
  assert.ok(javaFiles.some((f) => f.path.endsWith('/integration/BuilderVillagerIntegration.java')));
  assert.ok(javaFiles.some((f) => f.path.endsWith('/integration/VillagerGenderIntegration.java')));
  assert.ok(javaFiles.some((f) => f.path.endsWith('/client/AddonRenderHooks.java')));

  const jsonFiles = files.filter((f) => f.language === 'json');
  assert.ok(jsonFiles.length >= 25);
  for (const file of jsonFiles) {
    assert.doesNotThrow(() => JSON.parse(file.content), `Invalid JSON in ${file.path}`);
  }

  assert.ok(files.some((f) => f.path === 'README.md' && f.category === 'docs'));
  assert.ok(files.some((f) => f.path === 'LICENSE' && f.category === 'docs'));

  const aw = files.find((f) => f.path === 'src/main/resources/your_create_addon.accesswidener');
  assert.ok(aw);
  assert.match(aw.content, /^accessWidener v2 official\n\naccessible class net\/minecraft\/world\/item\/CreativeModeTab\$Output\n$/);

  const script = generateScaffoldScript(getDefaultConfig());
  assert.match(script, /cat <<'EOF' > "README\.md"/);
  assert.equal(script.includes('fabric-mod/README.md'), false);
  assert.match(script, /cat <<'EOF' > "fabric-mod\/LICENSE"/);
  assert.match(script, /your_create_addon\.accesswidener/);
});

