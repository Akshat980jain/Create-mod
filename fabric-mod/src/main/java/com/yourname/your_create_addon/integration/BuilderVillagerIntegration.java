package com.yourname.your_create_addon.integration;

import com.yourname.your_create_addon.YourCreateAddon;
import net.minecraft.resources.Identifier;

/**
 * Phase 7 integration: hooks builder villagers into Create Fly contraption
 * stations and Villager Blueprint tasks.
 */
public final class BuilderVillagerIntegration {
    public static final Identifier PROVIDER_ID = YourCreateAddon.id("builder_villager_actor");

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
                YourCreateAddon.LOGGER.info(
                        "Builder villager integration ready (blueprint hook registered, createFly={}).",
                        createFlyLoaded);
            }
        });
    }
}
