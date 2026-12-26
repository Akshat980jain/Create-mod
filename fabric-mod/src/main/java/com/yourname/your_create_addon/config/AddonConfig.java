package com.yourname.your_create_addon.config;

import com.yourname.your_create_addon.YourCreateAddon;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Properties;
import net.fabricmc.loader.api.FabricLoader;

/**
 * Lightweight properties-backed configuration stored in config/your_create_addon.properties.
 */
public final class AddonConfig {
    private static final String FILE_NAME = YourCreateAddon.MOD_ID + ".properties";

    private final boolean enableGolemKinetics;
    private final boolean enableBuilderVillagers;
    private final boolean enableVillagerGenderCompat;
    private final int golemStressCapacityPerUnit;
    private final float baseHubRpm;

    public AddonConfig(
            boolean enableGolemKinetics,
            boolean enableBuilderVillagers,
            boolean enableVillagerGenderCompat,
            int golemStressCapacityPerUnit,
            float baseHubRpm) {
        this.enableGolemKinetics = enableGolemKinetics;
        this.enableBuilderVillagers = enableBuilderVillagers;
        this.enableVillagerGenderCompat = enableVillagerGenderCompat;
        this.golemStressCapacityPerUnit = Math.max(16, golemStressCapacityPerUnit);
        this.baseHubRpm = Math.max(1.0f, baseHubRpm);
    }

    public static AddonConfig defaults() {
        return new AddonConfig(true, true, true, 256, 32.0f);
    }

    public static AddonConfig load() {
        Path configPath = FabricLoader.getInstance().getConfigDir().resolve(FILE_NAME);
        Properties props = new Properties();

        if (Files.exists(configPath)) {
            try (InputStream in = Files.newInputStream(configPath)) {
                props.load(in);
            } catch (IOException e) {
                YourCreateAddon.LOGGER.warn("Failed to read {}: {}", configPath, e.getMessage());
                return defaults();
            }
        }

        AddonConfig loaded = new AddonConfig(
                parseBoolean(props, "enable_golem_kinetics", true),
                parseBoolean(props, "enable_builder_villagers", true),
                parseBoolean(props, "enable_villager_gender_compat", true),
                parseInt(props, "golem_stress_capacity_per_unit", 256),
                parseFloat(props, "base_hub_rpm", 32.0f)
        );

        save(configPath, loaded);
        return loaded;
    }

    private static void save(Path configPath, AddonConfig config) {
        Properties props = new Properties();
        props.setProperty("enable_golem_kinetics", Boolean.toString(config.enableGolemKinetics));
        props.setProperty("enable_builder_villagers", Boolean.toString(config.enableBuilderVillagers));
        props.setProperty("enable_villager_gender_compat", Boolean.toString(config.enableVillagerGenderCompat));
        props.setProperty("golem_stress_capacity_per_unit", Integer.toString(config.golemStressCapacityPerUnit));
        props.setProperty("base_hub_rpm", Float.toString(config.baseHubRpm));

        try {
            Files.createDirectories(configPath.getParent());
            try (OutputStream out = Files.newOutputStream(configPath)) {
                props.store(out, "Create Fabric 26.2 Addon Configuration");
            }
        } catch (IOException e) {
            YourCreateAddon.LOGGER.warn("Failed to write {}: {}", configPath, e.getMessage());
        }
    }

    private static boolean parseBoolean(Properties props, String key, boolean fallback) {
        String raw = props.getProperty(key);
        return raw == null ? fallback : Boolean.parseBoolean(raw.trim());
    }

    private static int parseInt(Properties props, String key, int fallback) {
        String raw = props.getProperty(key);
        if (raw == null) return fallback;
        try {
            return Integer.parseInt(raw.trim());
        } catch (NumberFormatException e) {
            return fallback;
        }
    }

    private static float parseFloat(Properties props, String key, float fallback) {
        String raw = props.getProperty(key);
        if (raw == null) return fallback;
        try {
            return Float.parseFloat(raw.trim());
        } catch (NumberFormatException e) {
            return fallback;
        }
    }

    public boolean enableGolemKinetics() {
        return enableGolemKinetics;
    }

    public boolean enableBuilderVillagers() {
        return enableBuilderVillagers;
    }

    public boolean enableVillagerGenderCompat() {
        return enableVillagerGenderCompat;
    }

    public int golemStressCapacityPerUnit() {
        return golemStressCapacityPerUnit;
    }

    public float baseHubRpm() {
        return baseHubRpm;
    }
}
