package com.yourname.your_create_addon.registry;

import com.yourname.your_create_addon.YourCreateAddon;
import net.minecraft.core.Registry;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.core.registries.Registries;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.ResourceKey;
import net.minecraft.world.item.CreativeModeTab;
import net.minecraft.world.item.ItemStack;

/**
 * Registers the addon's Creative Mode Tab directly with vanilla BuiltInRegistries
 * so Create Fly addons stay free of any hard Fabric API requirement.
 */
public final class ModCreativeTabs {
    public static final ResourceKey<CreativeModeTab> MAIN_TAB_KEY = ResourceKey.create(
            Registries.CREATIVE_MODE_TAB,
            YourCreateAddon.id("main")
    );

    public static final CreativeModeTab MAIN_TAB = Registry.register(
            BuiltInRegistries.CREATIVE_MODE_TAB,
            MAIN_TAB_KEY,
            CreativeModeTab.builder(CreativeModeTab.Row.TOP, 6)
                    .title(Component.translatable("itemGroup." + YourCreateAddon.MOD_ID + ".main"))
                    .icon(() -> new ItemStack(ModItems.KINETIC_HUB))
                    .displayItems((parameters, output) -> {
                        output.accept(ModItems.KINETIC_HUB);
                        output.accept(ModItems.ANDESITE_GEAR_FRAME);
                        output.accept(ModItems.GOLEM_DYNAMO_CASING);
                        output.accept(ModItems.KINETIC_TOKEN);
                        output.accept(ModItems.VILLAGER_BLUEPRINT);
                    })
                    .build()
    );

    private ModCreativeTabs() {}

    public static void register() {
        YourCreateAddon.LOGGER.info("Registered creative mode tab for {}.", YourCreateAddon.MOD_ID);
    }
}
