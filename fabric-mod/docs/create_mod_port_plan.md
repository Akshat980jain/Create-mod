# Create Mod -> Fabric 26.2: Port / Integration Plan

Compiled Dec 26, 2026 — companion to `create_mod_reference_summary.md`.

## 0. Check this before writing any port code

- The official Create team has not shipped a Fabric build for Minecraft 1.21.1 or newer — their Fabric fork has been stalled for over a year.
- A third-party full reimplementation, **Create Fly** (by ZurrTum, GitHub `ZurrTum/Create-Fly`), already exists and is actively maintained. It reimplements Create's full feature set natively for Fabric, bundling its own ports of Flywheel ("Vanillin") and Ponder, and does **not** require Fabric API as a dependency.
- Create Fly already has builds for Minecraft 26.2 (including `26.2-rc-2`), not just older 1.21.x.
- Create Fly TODO items still flagged as incomplete: console/chat commands, some Fabric-event compatibility hooks, and some other-mod compatibility layers.
- Tools like Sinytra Connector / Forgified Fabric API go the **opposite direction** — they let Fabric-API mods run on NeoForge, not NeoForge jars on Fabric Loader.

| Goal | Best path |
| --- | --- |
| Just want Create's blocks/machines available in your Fabric 26.2 modpack | Install Create Fly as a dependency — don't re-port it |
| Want your own mods (golem family, builder villagers, villager gender) to hook into Create's kinetic network / contraptions | Build a small addon mod that depends on Create Fly's API, not a full reimplementation |
| Want a fully custom, from-scratch Create clone | Do the full port below, using Create Fly's source as a working Fabric-native reference alongside the NeoForge source |

## 1. Recommended default

Build an addon mod against Create Fly rather than a full port. It is already Fabric-native, already targets MC 26.2, and solves kinetic networks, contraption movement, and Flywheel rendering.

## 2. Fabric project setup

- `fabric.mod.json`: `schemaVersion: 1`, `id: your_create_addon`, `version: 0.1.0`, `depends: { fabricloader: ">=0.20.1", minecraft: "26.2", "create-fly": ">=6.0.9" }`
- `gradle.properties`: `minecraft_version=26.2`, `loader_version=0.20.1`, `fabric_version` (optional), `mod_version=0.1.0`, `maven_group=com.yourname`, `archives_base_name=your_create_addon`
- Build dependency: `modImplementation "curse.maven:create-fly-1346281:<file-id>"`

## 3. Phased roadmap

- **Phase 0 — Decide the scope.** Confirm addon-on-Create-Fly vs. full custom port.
- **Phase 1 — Toolchain.** Fabric Loom + Gradle set up for MC 26.2 / Loader 0.20.1 with official Mojang mappings (not Yarn).
- **Phase 2 — Registries.** Register blocks/items/fluids/entities via Fabric's Registry API.
- **Phase 3 — Reuse assets as-is.** Textures, models, blockstates, lang entries, sounds, and particle definitions can be copied if licensing allows.
- **Phase 4 — Data.** Recipes, loot tables, tags, advancements, worldgen. Custom `create:*` recipe types require Fabric-side serializers.
- **Phase 5 — Core systems.** Kinetic network propagation, contraption assembly/movement, and Flywheel instanced rendering.
- **Phase 6 — Content build order (if full-porting).** Decorative blocks -> kinetic transmission -> single-input machines -> multi-step machines -> contraptions -> trains/signals -> custom mod hooks.
- **Phase 7 — Integration with your own mods.** Wire builder villagers, golem family, and villager hooks into contraptions and kinetic networks.

## 4. What will NOT carry over automatically

- Java logic in `.class` files (block entities, kinetic network code, contraption movement, Mixins)
- NeoForge-specific data: `data/create/neoforge/*` (biome modifiers) and capability/event systems
- Flywheel rendering hooks (Create Fly bundles a "Vanillin" Flywheel port)
- Licensing — check Create's `LICENSE.md` before redistributing any assets

## 5. Immediate next steps

1. Install Create Fly in a throwaway Fabric 26.2 instance and verify it covers what you need.
2. Scaffold the addon mod (Phases 1–2) and load it alongside Create Fly with zero custom content first.
3. If a full port is needed, start with a minimal slice (Shaft + Cogwheel + Millstone) end-to-end before scaling to all ~701 blocks.
