package com.yourname.your_create_addon;

import com.yourname.your_create_addon.client.AddonRenderHooks;
import net.fabricmc.api.ClientModInitializer;

/**
 * Client-only Fabric entrypoint for Your Create Addon on Minecraft 26.2.
 */
public class YourCreateAddonClient implements ClientModInitializer {
    @Override
    public void onInitializeClient() {
        YourCreateAddon.LOGGER.info("Initializing client hooks for {}.", YourCreateAddon.MOD_ID);
        AddonRenderHooks.initialize();
    }
}
