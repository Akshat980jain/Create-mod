package com.yourname.your_create_addon.client;

import com.yourname.your_create_addon.YourCreateAddon;
import com.yourname.your_create_addon.integration.CreateFlyBridge;

/**
 * Tracks client-side renderer backend selection. Create Fly bundles its own
 * Vanillin Flywheel port on Fabric 26.2.
 */
public final class AddonRenderHooks {
    public enum RenderBackend {
        VANILLIN_INSTANCED,
        VANILLA_FALLBACK
    }

    private static RenderBackend activeBackend = RenderBackend.VANILLA_FALLBACK;

    private AddonRenderHooks() {}

    public static void initialize() {
        activeBackend = CreateFlyBridge.isCreateFlyLoaded()
                ? RenderBackend.VANILLIN_INSTANCED
                : RenderBackend.VANILLA_FALLBACK;
        YourCreateAddon.LOGGER.info("Client render backend selected: {}", activeBackend);
    }

    public static RenderBackend getActiveBackend() {
        return activeBackend;
    }
}
