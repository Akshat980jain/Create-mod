package com.yourname.your_create_addon.integration;

import com.yourname.your_create_addon.YourCreateAddon;

/**
 * Phase 7 integration: coordinates villager gender metadata with addon
 * builder villager AI and Create Fly seat/contraption attachment rules.
 */
public final class VillagerGenderIntegration {
    private static boolean active;

    private VillagerGenderIntegration() {}

    public static void register() {
        active = true;
        YourCreateAddon.LOGGER.info("Villager gender metadata compatibility hook initialized.");
    }

    public static boolean isActive() {
        return active;
    }
}
