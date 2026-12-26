# Create Fabric 26.2 Addon & Workbench

Complete Fabric 26.2 mod scaffold (`fabric-mod/`), GitHub Actions `.jar` build pipeline (`.github/workflows/build-fabric-mod.yml`), and interactive Create 6.0.10 reference workbench (`src/`).

## Repository Layout

- **`fabric-mod/`** — Fabric 26.2 mod project (`your_create_addon`) targeting **Minecraft 26.2** and **Fabric Loader 0.20.1+** with **Create Fly** integration (no Fabric API required).
  - `src/main/java/com/yourname/your_create_addon/` — Mod entrypoint, config loader, block/item/creative-tab registries, custom blocks (`KineticHubBlock`, `GolemDynamoBlock`), Create Fly runtime bridge, and Phase 7 integration modules (golem kinetics, builder villagers, villager gender metadata).
  - `src/client/java/com/yourname/your_create_addon/` — Client entrypoint and Vanillin/Flywheel compatibility render hook tracker.
  - `src/main/resources/` — `fabric.mod.json`, mixins config, `en_us.json`, blockstates, block/item models, item definitions, loot tables, crafting recipes, advancements, tags (`create:wrench_pickup`, `minecraft:mineable/pickaxe`, `your_create_addon:kinetic_addon`), and the extracted Create 6.0.10 inventory summary manifest.
  - `docs/` — Port plan and Create 6.0.10 content reference summary.
  - `build.gradle`, `gradle.properties`, `settings.gradle`, `LICENSE` — Gradle build configuration.
- **`.github/workflows/build-fabric-mod.yml`** — GitHub Actions CI/CD workflow that compiles `fabric-mod/` on push/PR and uploads downloadable `.jar` artifacts (plus publishes a GitHub Release on `v*` tags).
- **`src/`** — React + Vite workbench UI for configuring mod coordinates, inspecting generated files, and searching the extracted Create 6.0.10 reference inventory.

## Getting Your Compiled `.jar` via GitHub Actions

1. Push **all** files in this repository to GitHub (not just `README.md`).
2. **Create Fly** for Minecraft 26.2 is already pinned to CurseForge file ID `10085321` (`create-fly-26.2-6.0.9-3.jar`) in `fabric-mod/gradle.properties`. To target a newer build, update `create_fly_file_id` there **or** set a repository variable named `CREATE_FLY_FILE_ID` under **Settings → Secrets and variables → Actions → Variables** (optional override: `CREATE_FLY_VERSION`).
3. Push to `main`/`master` (or trigger **Actions → Build Fabric Mod JAR → Run workflow**). The pipeline runs with **Java 25** and **Gradle 9.5.1** for unobfuscated Minecraft 26.2.
4. Open the completed workflow run and download the `.jar` artifact from the **Artifacts** section.
5. Push a version tag (for example `git tag v0.1.0 && git push --tags`) to automatically publish a GitHub Release with the `.jar` attached.

## Local Build (Optional)

```bash
cd fabric-mod
gradle build --no-daemon
# Output JARs appear in fabric-mod/build/libs/
```

> **License note:** Addon starter code is MIT-licensed (`fabric-mod/LICENSE`). Do **not** redistribute extracted Create textures, models, or sounds without reviewing Create's own `LICENSE.md`.
