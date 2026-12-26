package com.yourname.your_create_addon.integration;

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
