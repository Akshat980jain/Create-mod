package com.yourname.your_create_addon.integration;

import com.yourname.your_create_addon.YourCreateAddon;
import java.util.Collection;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;
import net.fabricmc.loader.api.FabricLoader;
import net.minecraft.resources.Identifier;

/**
 * Runtime detection and hook registry for Create Fly (mod ID: "create-fly").
 * Isolates addon code from Create Fly's internal package layout until specific
 * API classes are pinned for the target Minecraft 26.2 release.
 */
public final class CreateFlyBridge {
    public static final String CREATE_FLY_MOD_ID = "create-fly";

    private static final Map<Identifier, KineticHookProvider> PROVIDERS = new LinkedHashMap<>();
    private static boolean initialized;
    private static boolean createFlyLoaded;
    private static String createFlyVersion = "missing";

    private CreateFlyBridge() {}

    public static void initialize() {
        if (initialized) {
            return;
        }
        initialized = true;

        FabricLoader loader = FabricLoader.getInstance();
        createFlyLoaded = loader.isModLoaded(CREATE_FLY_MOD_ID);
        if (createFlyLoaded) {
            createFlyVersion = loader.getModContainer(CREATE_FLY_MOD_ID)
                    .map(container -> container.getMetadata().getVersion().getFriendlyString())
                    .orElse("unknown");
            YourCreateAddon.LOGGER.info("Detected Create Fly {} — native Fabric kinetic bridge active.", createFlyVersion);
        } else {
            YourCreateAddon.LOGGER.warn("Create Fly ({}) is not loaded — running in standalone fallback mode.", CREATE_FLY_MOD_ID);
        }
    }

    public static void registerProvider(KineticHookProvider provider) {
        if (!initialized) {
            initialize();
        }
        PROVIDERS.put(provider.id(), provider);
        provider.onBridgeReady(createFlyLoaded);
    }

    public static boolean isCreateFlyLoaded() {
        return createFlyLoaded;
    }

    public static String getCreateFlyVersion() {
        return createFlyVersion;
    }

    public static int getProviderCount() {
        return PROVIDERS.size();
    }

    public static Collection<KineticHookProvider> getProviders() {
        return Collections.unmodifiableCollection(PROVIDERS.values());
    }
}
