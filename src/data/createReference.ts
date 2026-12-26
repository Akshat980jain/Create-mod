export interface RoadmapPhase {
  id: string;
  phase: string;
  title: string;
  summary: string;
  addonImpact: string;
  fullPortImpact: string;
}

export interface RecipeTypeStat {
  type: string;
  count: number;
  category: 'create' | 'minecraft';
  machine: string;
}

export interface TextureCategoryStat {
  category: string;
  count: number;
  animated: number;
}

export interface ReferenceItem {
  id: string;
  name: string;
  category: 'block' | 'item' | 'entity' | 'fluid' | 'enchantment' | 'damage_type' | 'worldgen' | 'neoforge_data';
  subsystem: string;
  portNote: string;
}

export function getReferenceKey(entry: Pick<ReferenceItem, 'category' | 'id'>): string {
  return `${entry.category}:${entry.id}`;
}

export interface DecisionOption {
  id: 'dependency' | 'addon' | 'full_port';
  goal: string;
  bestPath: string;
  effort: string;
  recommended: boolean;
}

export const SOURCE_PDFS = [
  {
    title: 'Create Mod -> Fabric 1.26.2 Port Plan',
    filename: 'Create_Mod___Fabric_1.26.2_Port_Plan_a5c4029f.pdf',
    href: '/assets/aistudio/Create_Mod___Fabric_1.26.2_Port_Plan_a5c4029f.pdf',
    pages: 5,
    compiled: 'Dec 26, 2026',
  },
  {
    title: 'Create Mod — Full Content Reference',
    filename: 'create_mod_reference.md_23913b51.pdf',
    href: '/assets/aistudio/create_mod_reference.md_23913b51.pdf',
    pages: 283,
    compiled: 'create-1_21_1-6_0_10_1.jar',
  },
];

export const DECISION_OPTIONS: DecisionOption[] = [
  {
    id: 'dependency',
    goal: 'Include Create blocks and machines in a Fabric 26.2 modpack',
    bestPath: 'Install Create Fly as a dependency instead of re-porting Create.',
    effort: 'Minutes',
    recommended: false,
  },
  {
    id: 'addon',
    goal: 'Hook custom mods (golem family, builder villagers, villager gender) into kinetics and contraptions',
    bestPath: 'Build a small Fabric addon mod that depends on Create Fly API.',
    effort: 'Days to weeks',
    recommended: true,
  },
  {
    id: 'full_port',
    goal: 'Maintain a standalone Create clone for licensing, learning, or missing internals',
    bestPath: 'Execute the full phased port using Create Fly and NeoForge Create side by side.',
    effort: 'Multi-month',
    recommended: false,
  },
];

export const MOD_METADATA_COMPARISON = [
  { field: 'Mod ID', source: 'create', target: 'your_create_addon' },
  { field: 'Mod Version', source: '6.0.10', target: '0.1.0 (create-fly >=6.0.9)' },
  { field: 'Mod Loader', source: 'NeoForge (javafml) 21.1.219+', target: 'Fabric Loader >=0.20.1' },
  { field: 'Minecraft Version', source: '1.21.1', target: '26.2 (Mojang mappings)' },
  { field: 'Rendering Engine', source: 'Flywheel 1.0.0-2.0', target: 'Vanillin (bundled in Create Fly)' },
  { field: 'Tutorial System', source: 'Ponder 1.0.82+', target: 'Bundled Ponder in Create Fly' },
  { field: 'Fabric API', source: 'Not applicable', target: 'Optional (Create Fly does not require it)' },
  { field: 'Optional Compat', source: 'Sodium 0.6.9+, Lithium 0.14.7+', target: 'Verify per Create Fly build' },
];

export const INVENTORY_METRICS = [
  { label: 'Blocks', value: 701, detail: 'Registered block IDs' },
  { label: 'Items', value: 204, detail: 'Registered item IDs' },
  { label: 'Models', value: 2762, detail: '1,977 blk · 776 itm · 9 ent' },
  { label: 'Textures', value: 1293, detail: '12 asset categories' },
  { label: 'Recipes', value: 1884, detail: '25 recipe types' },
  { label: 'Blockstates', value: 643, detail: 'Blockstate JSONs' },
  { label: 'Loot Tables', value: 640, detail: 'Block drop tables' },
  { label: 'Advancements', value: 1150, detail: '102 named entries' },
  { label: 'Sound Events', value: 79, detail: '38 raw .ogg files' },
  { label: 'Ponder Scenes', value: 86, detail: 'Scripted tutorial topics' },
  { label: 'Structures', value: 67, detail: 'NBT gametest templates' },
  { label: 'Entities & Fluids', value: 13, detail: '9 entities · 4 fluids' },
];

export const ROADMAP_PHASES: RoadmapPhase[] = [
  {
    id: 'phase-0',
    phase: 'Phase 0',
    title: 'Decide the scope',
    summary:
      'Confirm addon-on-Create-Fly versus full custom port before touching Phase 2+. This single decision determines everything downstream.',
    addonImpact: 'Select Create Fly dependency target and document integration surface.',
    fullPortImpact: 'Plan multi-month kinetic network, contraption, and rendering reimplementation.',
  },
  {
    id: 'phase-1',
    phase: 'Phase 1',
    title: 'Toolchain & mappings',
    summary:
      'Configure Fabric Loom + Gradle for MC 26.2 and Loader 0.20.1. Confirm official Mojang mappings (not Yarn) for unobfuscated snapshot-era builds.',
    addonImpact: 'Pin curse.maven:create-fly-1346281:<file-id> or Modrinth Maven coordinate.',
    fullPortImpact: 'Decompile Create Fly and NeoForge Create side by side as reference codebases.',
  },
  {
    id: 'phase-2',
    phase: 'Phase 2',
    title: 'Registries',
    summary:
      'Register blocks, items, fluids, and entities through Fabric Registry API using create_mod_reference.md as the inventory checklist.',
    addonImpact: 'Register only your new addon blocks, items, and entities.',
    fullPortImpact: 'Register all 701 blocks, 204 items, 9 entities, and 4 fluids.',
  },
  {
    id: 'phase-3',
    phase: 'Phase 3',
    title: 'Reuse assets as-is',
    summary:
      'Textures, models, blockstates, lang entries, sounds, and particle definitions are pure data and do not need re-authoring if licensing permits.',
    addonImpact: 'Reference Create Fly assets directly or ship only new addon textures.',
    fullPortImpact: 'Verify LICENSE.md before migrating 1,293 textures and 2,762 models.',
  },
  {
    id: 'phase-4',
    phase: 'Phase 4',
    title: 'Data & custom recipe types',
    summary:
      'Reuse recipes, loot tables, tags, advancements, and worldgen JSON. Custom create:* recipe types need matching Fabric-side serializers.',
    addonImpact: 'Author addon recipes targeting Create Fly existing create:* serializers.',
    fullPortImpact: 'Implement serializers for milling, crushing, deploying, sequenced_assembly, and mixing.',
  },
  {
    id: 'phase-5',
    phase: 'Phase 5',
    title: 'Core systems',
    summary:
      'Kinetic network propagation, contraption assembly and movement, and Flywheel-based instanced rendering represent the bulk of porting complexity.',
    addonImpact: 'Already solved by Create Fly (bundled Vanillin/Flywheel & Ponder).',
    fullPortImpact: 'Reimplement rotation graph, stress capacity, contraptions, and instanced rendering.',
  },
  {
    id: 'phase-6',
    phase: 'Phase 6',
    title: 'Content build order',
    summary:
      'Build in verifiable layers: decorative/static blocks -> kinetic transmission -> single-input machines -> multi-step machines -> contraptions -> trains/signals.',
    addonImpact: 'Test a minimal custom block or item hook before expanding content.',
    fullPortImpact: 'Validate Shaft + Cogwheel + Millstone end-to-end before scaling to ~701 blocks.',
  },
  {
    id: 'phase-7',
    phase: 'Phase 7',
    title: 'Custom mod integration',
    summary:
      'Wire hooks for builder villagers, golem family, and village mechanics against the stable kinetic and contraption API surface.',
    addonImpact: 'Connect builder villagers to contraptions and golems as kinetic sources.',
    fullPortImpact: 'Expose custom extension hooks inside your Phase 5/6 architecture.',
  },
];

export const NON_CARRYOVER_ITEMS = [
  {
    title: 'Java logic in .class files',
    detail:
      'Block entities, kinetic network propagation, contraption movement, and Mixins are compiled Java bytecode, not data. Everything must be reimplemented on Fabric or delegated to Create Fly.',
    severity: 'Blocker',
  },
  {
    title: 'NeoForge-specific data & capabilities',
    detail:
      'data/create/neoforge/* (3 biome modifier JSONs: striated_ores_nether, striated_ores_overworld, zinc_ore) and NeoForge capability/event systems do not exist on Fabric.',
    severity: 'Replace',
  },
  {
    title: 'Flywheel rendering hooks',
    detail:
      'Client-side instanced rendering hooks tied to NeoForge Flywheel 1.0.0-2.0 need a Fabric-native renderer. Create Fly bundles its own Vanillin Flywheel port.',
    severity: 'Replace',
  },
  {
    title: 'Asset licensing (LICENSE.md)',
    detail:
      'Check Create LICENSE.md before redistributing extracted textures, models, sounds, or lang files inside your own mod JAR, even for a port.',
    severity: 'Review',
  },
  {
    title: 'Create Fly incomplete TODOs',
    detail:
      'Per the port plan, Create Fly still notes console/chat commands, some Fabric-event compatibility hooks, and certain third-party mod compatibility layers as incomplete.',
    severity: 'Watch',
  },
  {
    title: 'Sinytra Connector direction',
    detail:
      'Sinytra Connector and Forgified Fabric API run Fabric mods on NeoForge, not NeoForge jars on Fabric Loader. NeoForge Create 6.0.10 cannot be dropped directly onto Fabric.',
    severity: 'Constraint',
  },
];

export const RECIPE_TYPE_STATS: RecipeTypeStat[] = [
  { type: 'minecraft:crafting_shaped', count: 375, category: 'minecraft', machine: 'Crafting Table' },
  { type: 'minecraft:stonecutting', count: 327, category: 'minecraft', machine: 'Stonecutter' },
  { type: 'minecraft:crafting_shapeless', count: 274, category: 'minecraft', machine: 'Crafting Table' },
  { type: 'create:milling', count: 246, category: 'create', machine: 'Millstone' },
  { type: 'create:crushing', count: 211, category: 'create', machine: 'Crushing Wheels' },
  { type: 'create:deploying', count: 167, category: 'create', machine: 'Deployer' },
  { type: 'create:splashing', count: 52, category: 'create', machine: 'Encased Fan + Water' },
  { type: 'create:pressing', count: 43, category: 'create', machine: 'Mechanical Press' },
  { type: 'minecraft:smelting', count: 37, category: 'minecraft', machine: 'Furnace' },
  { type: 'create:cutting', count: 32, category: 'create', machine: 'Mechanical Saw' },
  { type: 'minecraft:blasting', count: 27, category: 'minecraft', machine: 'Blast Furnace' },
  { type: 'create:haunting', count: 22, category: 'create', machine: 'Encased Fan + Soul Fire' },
  { type: 'create:filling', count: 19, category: 'create', machine: 'Spout' },
  { type: 'create:mixing', count: 14, category: 'create', machine: 'Mechanical Mixer + Basin' },
  { type: 'create:item_application', count: 8, category: 'create', machine: 'In-World Use' },
  { type: 'create:compacting', count: 7, category: 'create', machine: 'Press + Basin' },
  { type: 'minecraft:smithing_transform', count: 6, category: 'minecraft', machine: 'Smithing Table' },
  { type: 'create:emptying', count: 5, category: 'create', machine: 'Item Drain' },
  { type: 'create:mechanical_crafting', count: 4, category: 'create', machine: 'Mechanical Crafter' },
  { type: 'create:sequenced_assembly', count: 3, category: 'create', machine: 'Multi-Step Chain' },
  { type: 'create:sandpaper_polishing', count: 1, category: 'create', machine: 'Sand Paper' },
  { type: 'create:item_copying', count: 1, category: 'create', machine: 'Blueprint / Clipboard' },
  { type: 'create:toolbox_dyeing', count: 1, category: 'create', machine: 'Toolbox Dyeing' },
  { type: 'minecraft:smoking', count: 1, category: 'minecraft', machine: 'Smoker' },
  { type: 'minecraft:campfire_cooking', count: 1, category: 'minecraft', machine: 'Campfire' },
];

export const TEXTURE_CATEGORY_STATS: TextureCategoryStat[] = [
  { category: 'block/', count: 961, animated: 4 },
  { category: 'item/', count: 122, animated: 0 },
  { category: 'particle/', count: 100, animated: 0 },
  { category: 'trims/', count: 40, animated: 0 },
  { category: 'gui/', count: 37, animated: 0 },
  { category: 'fluid/', count: 10, animated: 9 },
  { category: 'entity/', count: 7, animated: 0 },
  { category: 'models/', count: 6, animated: 0 },
  { category: 'special/', count: 6, animated: 0 },
  { category: 'ponder/', count: 2, animated: 0 },
  { category: 'map/', count: 1, animated: 0 },
  { category: 'misc/', count: 1, animated: 1 },
];

export const TAG_COUNTS = [
  { namespace: 'create', count: 79, note: 'Core tags (casing, tracks, wrench_pickup, seats, fan catalysts)' },
  { namespace: 'c', count: 63, note: 'Common convention tags (ores/zinc, plates, ingots, buckets)' },
  { namespace: 'minecraft', count: 39, note: 'Vanilla tags (mineable/pickaxe, rails, slabs, stairs, doors)' },
  { namespace: 'neoforge', count: 3, note: 'Data maps (oxidizables, waxables, furnace_fuels) — must replace' },
  { namespace: 'quark', count: 1, note: 'Optional compat tag (non_double_door)' },
  { namespace: 'curios', count: 1, note: 'Optional compat tag (head)' },
];

export const REFERENCE_CATALOG: ReferenceItem[] = [
  // Core kinetic transmission (recommended minimal vertical slice)
  { id: 'create:shaft', name: 'Shaft', category: 'block', subsystem: 'Kinetic Transmission', portNote: 'Minimal vertical slice' },
  { id: 'create:cogwheel', name: 'Cogwheel', category: 'block', subsystem: 'Kinetic Transmission', portNote: 'Minimal vertical slice' },
  { id: 'create:large_cogwheel', name: 'Large Cogwheel', category: 'block', subsystem: 'Kinetic Transmission', portNote: '2:1 speed ratio mesh' },
  { id: 'create:gearbox', name: 'Gearbox', category: 'block', subsystem: 'Kinetic Transmission', portNote: '4-way directional split' },
  { id: 'create:gearshift', name: 'Gearshift', category: 'block', subsystem: 'Kinetic Transmission', portNote: 'Redstone rotation invert' },
  { id: 'create:clutch', name: 'Clutch', category: 'block', subsystem: 'Kinetic Transmission', portNote: 'Redstone disconnect' },
  { id: 'create:encased_chain_drive', name: 'Encased Chain Drive', category: 'block', subsystem: 'Kinetic Transmission', portNote: 'Adjacent torque transfer' },
  { id: 'create:adjustable_chain_gearshift', name: 'Adjustable Chain Gearshift', category: 'block', subsystem: 'Kinetic Transmission', portNote: 'Signal-scaled speed' },
  { id: 'create:rotation_speed_controller', name: 'Rotation Speed Controller', category: 'block', subsystem: 'Kinetic Transmission', portNote: 'Fine-tuned RPM control' },
  { id: 'create:sequenced_gearshift', name: 'Sequenced Gearshift', category: 'block', subsystem: 'Kinetic Transmission', portNote: 'Programmed rotation steps' },
  { id: 'create:belt', name: 'Belt', category: 'block', subsystem: 'Kinetic Transmission', portNote: 'Multi-block transport + torque' },
  { id: 'create:chain_conveyor', name: 'Chain Conveyor', category: 'block', subsystem: 'Logistics', portNote: 'Package routing network' },

  // Power generation & gauges
  { id: 'create:hand_crank', name: 'Hand Crank', category: 'block', subsystem: 'Generation', portNote: 'Manual SU input' },
  { id: 'create:water_wheel', name: 'Water Wheel', category: 'block', subsystem: 'Generation', portNote: 'Flow-driven SU source' },
  { id: 'create:large_water_wheel', name: 'Large Water Wheel', category: 'block', subsystem: 'Generation', portNote: 'High-torque SU source' },
  { id: 'create:windmill_bearing', name: 'Windmill Bearing', category: 'block', subsystem: 'Generation', portNote: 'Sail-driven contraption' },
  { id: 'create:steam_engine', name: 'Steam Engine', category: 'block', subsystem: 'Generation', portNote: 'Boiler SU output' },
  { id: 'create:creative_motor', name: 'Creative Motor', category: 'block', subsystem: 'Generation', portNote: 'Configurable test RPM' },
  { id: 'create:speedometer', name: 'Speedometer', category: 'block', subsystem: 'Gauges', portNote: 'Network RPM readout' },
  { id: 'create:stressometer', name: 'Stressometer', category: 'block', subsystem: 'Gauges', portNote: 'Network SU load readout' },
  { id: 'create:flywheel', name: 'Flywheel', category: 'block', subsystem: 'Decorative', portNote: 'Spinning brass visual' },

  // Processing machines
  { id: 'create:millstone', name: 'Millstone', category: 'block', subsystem: 'Processing', portNote: 'Minimal vertical slice · 246 recipes' },
  { id: 'create:crushing_wheel', name: 'Crushing Wheel', category: 'block', subsystem: 'Processing', portNote: '211 recipes' },
  { id: 'create:mechanical_press', name: 'Mechanical Press', category: 'block', subsystem: 'Processing', portNote: '43 pressing + 7 compacting recipes' },
  { id: 'create:mechanical_mixer', name: 'Mechanical Mixer', category: 'block', subsystem: 'Processing', portNote: '14 mixing recipes' },
  { id: 'create:mechanical_saw', name: 'Mechanical Saw', category: 'block', subsystem: 'Processing', portNote: '32 cutting recipes' },
  { id: 'create:deployer', name: 'Deployer', category: 'block', subsystem: 'Processing', portNote: '167 deploying recipes' },
  { id: 'create:mechanical_crafter', name: 'Mechanical Crafter', category: 'block', subsystem: 'Processing', portNote: '4 grid crafting recipes' },
  { id: 'create:basin', name: 'Basin', category: 'block', subsystem: 'Processing', portNote: 'Mixer/Press receptacle' },
  { id: 'create:depot', name: 'Depot', category: 'block', subsystem: 'Processing', portNote: 'Single-stack pedestal' },
  { id: 'create:encased_fan', name: 'Encased Fan', category: 'block', subsystem: 'Processing', portNote: '52 splashing · 22 haunting recipes' },
  { id: 'create:blaze_burner', name: 'Blaze Burner', category: 'block', subsystem: 'Processing', portNote: 'Heated & superheated recipes' },
  { id: 'create:spout', name: 'Spout', category: 'block', subsystem: 'Fluid Processing', portNote: '19 filling recipes' },
  { id: 'create:item_drain', name: 'Item Drain', category: 'block', subsystem: 'Fluid Processing', portNote: '5 emptying recipes' },
  { id: 'create:mechanical_arm', name: 'Mechanical Arm', category: 'block', subsystem: 'Logistics', portNote: 'Multi-target item transfer' },

  // Contraptions, fluids & trains
  { id: 'create:mechanical_bearing', name: 'Mechanical Bearing', category: 'block', subsystem: 'Contraptions', portNote: 'Rotational contraption pivot' },
  { id: 'create:clockwork_bearing', name: 'Clockwork Bearing', category: 'block', subsystem: 'Contraptions', portNote: 'Time-synced rotation' },
  { id: 'create:mechanical_piston', name: 'Mechanical Piston', category: 'block', subsystem: 'Contraptions', portNote: 'Linear extension contraption' },
  { id: 'create:gantry_carriage', name: 'Gantry Carriage', category: 'block', subsystem: 'Contraptions', portNote: 'Linear shaft traversal' },
  { id: 'create:rope_pulley', name: 'Rope Pulley', category: 'block', subsystem: 'Contraptions', portNote: 'Vertical hoist contraption' },
  { id: 'create:elevator_pulley', name: 'Elevator Pulley', category: 'block', subsystem: 'Contraptions', portNote: 'Multi-floor elevator' },
  { id: 'create:cart_assembler', name: 'Cart Assembler', category: 'block', subsystem: 'Contraptions', portNote: 'Minecart contraption builder' },
  { id: 'create:mechanical_drill', name: 'Mechanical Drill', category: 'block', subsystem: 'Contraptions', portNote: 'Contraption actor' },
  { id: 'create:mechanical_harvester', name: 'Mechanical Harvester', category: 'block', subsystem: 'Contraptions', portNote: 'Crop contraption actor' },
  { id: 'create:mechanical_plough', name: 'Mechanical Plough', category: 'block', subsystem: 'Contraptions', portNote: 'Block/entity contraption actor' },
  { id: 'create:mechanical_roller', name: 'Mechanical Roller', category: 'block', subsystem: 'Contraptions', portNote: 'Track/path paving actor' },
  { id: 'create:fluid_pipe', name: 'Fluid Pipe', category: 'block', subsystem: 'Fluids', portNote: 'Fluid network segment' },
  { id: 'create:fluid_tank', name: 'Fluid Tank', category: 'block', subsystem: 'Fluids', portNote: 'Multiblock fluid storage' },
  { id: 'create:mechanical_pump', name: 'Mechanical Pump', category: 'block', subsystem: 'Fluids', portNote: 'Kinetic fluid propulsion' },
  { id: 'create:track', name: 'Train Track', category: 'block', subsystem: 'Trains', portNote: 'Curved railway spline' },
  { id: 'create:track_station', name: 'Train Station', category: 'block', subsystem: 'Trains', portNote: 'Train assembly & schedule stop' },
  { id: 'create:track_signal', name: 'Train Signal', category: 'block', subsystem: 'Trains', portNote: 'Block-section semaphore' },
  { id: 'create:controls', name: 'Train Controls', category: 'block', subsystem: 'Trains', portNote: 'Driver seat controls' },

  // Casings, logistics & materials
  { id: 'create:andesite_casing', name: 'Andesite Casing', category: 'block', subsystem: 'Casings', portNote: 'Basic machine tier' },
  { id: 'create:brass_casing', name: 'Brass Casing', category: 'block', subsystem: 'Casings', portNote: 'Advanced machine tier' },
  { id: 'create:copper_casing', name: 'Copper Casing', category: 'block', subsystem: 'Casings', portNote: 'Fluid machine tier' },
  { id: 'create:railway_casing', name: 'Train Casing', category: 'block', subsystem: 'Casings', portNote: 'Railway tier' },
  { id: 'create:packager', name: 'Packager', category: 'block', subsystem: 'High Logistics', portNote: 'Cardboard package I/O' },
  { id: 'create:package_frogport', name: 'Package Frogport', category: 'block', subsystem: 'High Logistics', portNote: 'Chain conveyor endpoint' },
  { id: 'create:factory_gauge', name: 'Factory Gauge', category: 'block', subsystem: 'High Logistics', portNote: 'Automated stock gauge' },
  { id: 'create:stock_link', name: 'Stock Link', category: 'block', subsystem: 'High Logistics', portNote: 'Network inventory bridge' },
  { id: 'create:stock_ticker', name: 'Stock Ticker', category: 'block', subsystem: 'High Logistics', portNote: 'Request interface' },
  { id: 'create:zinc_ore', name: 'Zinc Ore', category: 'block', subsystem: 'Worldgen', portNote: 'Requires Fabric biome modifier' },
  { id: 'create:deepslate_zinc_ore', name: 'Deepslate Zinc Ore', category: 'block', subsystem: 'Worldgen', portNote: 'Requires Fabric biome modifier' },

  // Key Items
  { id: 'create:andesite_alloy', name: 'Andesite Alloy', category: 'item', subsystem: 'Materials', portNote: 'Core early progression material' },
  { id: 'create:brass_ingot', name: 'Brass Ingot', category: 'item', subsystem: 'Materials', portNote: 'Blaze-heated mixing alloy' },
  { id: 'create:zinc_ingot', name: 'Zinc Ingot', category: 'item', subsystem: 'Materials', portNote: 'Core metal ingot' },
  { id: 'create:precision_mechanism', name: 'Precision Mechanism', category: 'item', subsystem: 'Components', portNote: 'Sequenced assembly item' },
  { id: 'create:electron_tube', name: 'Electron Tube', category: 'item', subsystem: 'Components', portNote: 'Rose quartz component' },
  { id: 'create:sturdy_sheet', name: 'Sturdy Sheet', category: 'item', subsystem: 'Components', portNote: 'Sequenced assembly sheet' },
  { id: 'create:iron_sheet', name: 'Iron Sheet', category: 'item', subsystem: 'Sheets', portNote: 'Mechanical Press output' },
  { id: 'create:brass_sheet', name: 'Brass Sheet', category: 'item', subsystem: 'Sheets', portNote: 'Mechanical Press output' },
  { id: 'create:copper_sheet', name: 'Copper Sheet', category: 'item', subsystem: 'Sheets', portNote: 'Mechanical Press output' },
  { id: 'create:golden_sheet', name: 'Golden Sheet', category: 'item', subsystem: 'Sheets', portNote: 'Mechanical Press output' },
  { id: 'create:wrench', name: 'Wrench', category: 'item', subsystem: 'Tools', portNote: 'Rotate & dismantle components' },
  { id: 'create:goggles', name: "Engineer's Goggles", category: 'item', subsystem: 'Equipment', portNote: 'HUD stress & fluid overlay' },
  { id: 'create:belt_connector', name: 'Mechanical Belt', category: 'item', subsystem: 'Tools', portNote: 'Links two shafts' },
  { id: 'create:super_glue', name: 'Super Glue', category: 'item', subsystem: 'Tools', portNote: 'Joins contraption blocks' },
  { id: 'create:extendo_grip', name: 'Extendo Grip', category: 'item', subsystem: 'Tools', portNote: 'Backtank-powered reach tool' },
  { id: 'create:potato_cannon', name: 'Potato Cannon', category: 'item', subsystem: 'Tools', portNote: 'Backtank-powered launcher' },
  { id: 'create:wand_of_symmetry', name: 'Wand Of Symmetry', category: 'item', subsystem: 'Tools', portNote: 'Mirrors block placement' },
  { id: 'create:schematic_and_quill', name: 'Schematic And Quill', category: 'item', subsystem: 'Schematics', portNote: 'Exports .nbt structure' },
  { id: 'create:filter', name: 'List Filter', category: 'item', subsystem: 'Logistics', portNote: 'Item matching filter' },
  { id: 'create:attribute_filter', name: 'Attribute Filter', category: 'item', subsystem: 'Logistics', portNote: 'Tag/attribute filter' },
  { id: 'create:package_filter', name: 'Package Filter', category: 'item', subsystem: 'Logistics', portNote: 'Address routing filter' },
  { id: 'create:copper_backtank', name: 'Copper Backtank', category: 'item', subsystem: 'Equipment', portNote: 'Pressurized air tank' },
  { id: 'create:netherite_backtank', name: 'Netherite Backtank', category: 'item', subsystem: 'Equipment', portNote: 'Lava-safe pressurized tank' },
  { id: 'create:linked_controller', name: 'Linked Controller', category: 'item', subsystem: 'Redstone', portNote: '6-channel wireless remote' },

  // All 9 Entities (complete list from PDF p.27-28)
  { id: 'create:carriage_contraption', name: 'Carriage Contraption', category: 'entity', subsystem: 'Contraptions', portNote: 'Train carriage entity' },
  { id: 'create:contraption', name: 'Contraption', category: 'entity', subsystem: 'Contraptions', portNote: 'Base moving contraption' },
  { id: 'create:crafting_blueprint', name: 'Crafting Blueprint', category: 'entity', subsystem: 'Wall Entity', portNote: 'Interactive recipe frame' },
  { id: 'create:gantry_contraption', name: 'Gantry Contraption', category: 'entity', subsystem: 'Contraptions', portNote: 'Linear gantry mover' },
  { id: 'create:package', name: 'Package', category: 'entity', subsystem: 'High Logistics', portNote: 'Throwable cardboard parcel' },
  { id: 'create:potato_projectile', name: 'Potato Projectile', category: 'entity', subsystem: 'Projectiles', portNote: 'Potato Cannon ammo' },
  { id: 'create:seat', name: 'Seat', category: 'entity', subsystem: 'Contraptions', portNote: 'Anchors player to contraption' },
  { id: 'create:stationary_contraption', name: 'Stationary Contraption', category: 'entity', subsystem: 'Contraptions', portNote: 'Bearing/windmill pivot' },
  { id: 'create:super_glue', name: 'Super Glue', category: 'entity', subsystem: 'Contraptions', portNote: 'Volume glue selection box' },

  // All 4 Fluids (complete list from PDF p.28)
  { id: 'create:chocolate', name: 'Chocolate', category: 'fluid', subsystem: 'Fluids', portNote: 'Flow & still animated textures' },
  { id: 'create:honey', name: 'Honey', category: 'fluid', subsystem: 'Fluids', portNote: 'Flow & still animated textures' },
  { id: 'create:potion', name: 'Potion', category: 'fluid', subsystem: 'Fluids', portNote: 'Fluid potion representation' },
  { id: 'create:tea', name: "Builder's Tea", category: 'fluid', subsystem: 'Fluids', portNote: 'Flow & still animated textures' },

  // All 2 Enchantments (complete list from PDF p.28)
  { id: 'create:capacity', name: 'Capacity', category: 'enchantment', subsystem: 'Backtank', portNote: 'Increases pressurized air cap' },
  { id: 'create:potato_recovery', name: 'Potato Recovery', category: 'enchantment', subsystem: 'Potato Cannon', portNote: 'Ammo recovery chance' },

  // All 9 Damage Types (complete list from PDF p.283)
  { id: 'create:crush', name: 'crush.json', category: 'damage_type', subsystem: 'Crushing Wheels', portNote: 'Data-driven JSON' },
  { id: 'create:cuckoo_surprise', name: 'cuckoo_surprise.json', category: 'damage_type', subsystem: 'Cuckoo Clock', portNote: 'Data-driven JSON' },
  { id: 'create:fan_fire', name: 'fan_fire.json', category: 'damage_type', subsystem: 'Encased Fan', portNote: 'Data-driven JSON' },
  { id: 'create:fan_lava', name: 'fan_lava.json', category: 'damage_type', subsystem: 'Encased Fan', portNote: 'Data-driven JSON' },
  { id: 'create:mechanical_drill', name: 'mechanical_drill.json', category: 'damage_type', subsystem: 'Mechanical Drill', portNote: 'Data-driven JSON' },
  { id: 'create:mechanical_roller', name: 'mechanical_roller.json', category: 'damage_type', subsystem: 'Mechanical Roller', portNote: 'Data-driven JSON' },
  { id: 'create:mechanical_saw', name: 'mechanical_saw.json', category: 'damage_type', subsystem: 'Mechanical Saw', portNote: 'Data-driven JSON' },
  { id: 'create:potato_cannon', name: 'potato_cannon.json', category: 'damage_type', subsystem: 'Potato Cannon', portNote: 'Data-driven JSON' },
  { id: 'create:run_over', name: 'run_over.json', category: 'damage_type', subsystem: 'Trains', portNote: 'Data-driven JSON' },

  // Worldgen & NeoForge-specific data (complete list from PDF p.281 & p.283)
  { id: 'create:worldgen/striated_ores_overworld', name: 'Striated Ores (Overworld)', category: 'worldgen', subsystem: 'Configured + Placed', portNote: 'Keep feature JSON, replace biome modifier' },
  { id: 'create:worldgen/striated_ores_nether', name: 'Striated Ores (Nether)', category: 'worldgen', subsystem: 'Configured + Placed', portNote: 'Keep feature JSON, replace biome modifier' },
  { id: 'create:worldgen/zinc_ore', name: 'Zinc Ore', category: 'worldgen', subsystem: 'Configured + Placed', portNote: 'Keep feature JSON, replace biome modifier' },
  { id: 'neoforge:biome_modifier/striated_ores_overworld', name: 'striated_ores_overworld.json', category: 'neoforge_data', subsystem: 'NeoForge Biome Modifier', portNote: 'Must convert to Fabric BiomeModifications' },
  { id: 'neoforge:biome_modifier/striated_ores_nether', name: 'striated_ores_nether.json', category: 'neoforge_data', subsystem: 'NeoForge Biome Modifier', portNote: 'Must convert to Fabric BiomeModifications' },
  { id: 'neoforge:biome_modifier/zinc_ore', name: 'zinc_ore.json', category: 'neoforge_data', subsystem: 'NeoForge Biome Modifier', portNote: 'Must convert to Fabric BiomeModifications' },
];
