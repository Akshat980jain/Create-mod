package com.yourname.your_create_addon.integration;

import com.yourname.your_create_addon.YourCreateAddon;
import net.minecraft.resources.Identifier;

/**
 * Phase 7 integration: allows golem family entities to act as mechanical
 * power sources feeding linked Golem Dynamo blocks.
 */
public final class GolemKineticIntegration {
    public static final Identifier PROVIDER_ID = YourCreateAddon.id("golem_kinetic_source");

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
                YourCreateAddon.LOGGER.info(
                        "Golem kinetic integration ready ({} SU/golem, createFly={}).",
                        stressCapacityPerUnit, createFlyLoaded);
            }
        });
    }
}
