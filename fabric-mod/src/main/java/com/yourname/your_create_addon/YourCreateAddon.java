package com.yourname.your_create_addon;

import com.yourname.your_create_addon.config.AddonConfig;
import com.yourname.your_create_addon.integration.BuilderVillagerIntegration;
import com.yourname.your_create_addon.integration.CreateFlyBridge;
import com.yourname.your_create_addon.integration.GolemKineticIntegration;
import com.yourname.your_create_addon.integration.VillagerGenderIntegration;
import com.yourname.your_create_addon.registry.ModBlocks;
import com.yourname.your_create_addon.registry.ModCreativeTabs;
import com.yourname.your_create_addon.registry.ModItems;
import net.fabricmc.api.ModInitializer;
import net.minecraft.resources.Identifier;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * Main Fabric entrypoint for Your Create Addon on Minecraft 26.2.
 * Uses vanilla Mojang registries directly so no Fabric API dependency is required.
 */
public class YourCreateAddon implements ModInitializer {
    public static final String MOD_ID = "your_create_addon";
    public static final Logger LOGGER = LoggerFactory.getLogger(MOD_ID);

    private static AddonConfig config;

    @Override
    public void onInitialize() {
        config = AddonConfig.load();
        LOGGER.info("Initializing {} on Fabric 26.2 (golemKinetics={}, builderVillagers={}, villagerGender={}).",
                MOD_ID,
                config.enableGolemKinetics(),
                config.enableBuilderVillagers(),
                config.enableVillagerGenderCompat());

        // Phase 2: Register blocks, items, and creative mode tab
        ModBlocks.register();
        ModItems.register();
        ModCreativeTabs.register();

        // Phase 5 / 7: Detect Create Fly and wire modular integration hooks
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
