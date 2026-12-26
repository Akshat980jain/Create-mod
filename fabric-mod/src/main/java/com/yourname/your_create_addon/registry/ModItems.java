package com.yourname.your_create_addon.registry;

import com.yourname.your_create_addon.YourCreateAddon;
import java.util.function.Function;
import net.minecraft.core.Registry;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.core.registries.Registries;
import net.minecraft.resources.Identifier;
import net.minecraft.resources.ResourceKey;
import net.minecraft.world.item.BlockItem;
import net.minecraft.world.item.Item;
import net.minecraft.world.level.block.Block;

/**
 * Phase 2 item registrations using Minecraft 26.2 Identifier, setId, and useBlockDescriptionPrefix.
 */
public final class ModItems {
    public static final Item KINETIC_HUB = registerBlockItem("kinetic_hub", ModBlocks.KINETIC_HUB);
    public static final Item ANDESITE_GEAR_FRAME = registerBlockItem("andesite_gear_frame", ModBlocks.ANDESITE_GEAR_FRAME);
    public static final Item GOLEM_DYNAMO_CASING = registerBlockItem("golem_dynamo_casing", ModBlocks.GOLEM_DYNAMO_CASING);

    public static final Item KINETIC_TOKEN = registerItem(
            "kinetic_token",
            Item::new,
            new Item.Properties().stacksTo(64)
    );

    public static final Item VILLAGER_BLUEPRINT = registerItem(
            "villager_blueprint",
            Item::new,
            new Item.Properties().stacksTo(16)
    );

    private ModItems() {}

    private static Item registerBlockItem(String name, Block block) {
        Identifier id = YourCreateAddon.id(name);
        ResourceKey<Item> key = ResourceKey.create(Registries.ITEM, id);
        Item.Properties properties = new Item.Properties()
                .useBlockDescriptionPrefix()
                .setId(key);
        return Registry.register(BuiltInRegistries.ITEM, key, new BlockItem(block, properties));
    }

    private static Item registerItem(
            String name,
            Function<Item.Properties, Item> factory,
            Item.Properties properties) {
        Identifier id = YourCreateAddon.id(name);
        ResourceKey<Item> key = ResourceKey.create(Registries.ITEM, id);
        return Registry.register(BuiltInRegistries.ITEM, key, factory.apply(properties.setId(key)));
    }

    public static void register() {
        YourCreateAddon.LOGGER.info("Registered addon items for {}.", YourCreateAddon.MOD_ID);
    }
}
