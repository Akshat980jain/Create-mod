package com.yourname.your_create_addon.registry;

import com.yourname.your_create_addon.YourCreateAddon;
import com.yourname.your_create_addon.block.GolemDynamoBlock;
import com.yourname.your_create_addon.block.KineticHubBlock;
import java.util.function.Function;
import net.minecraft.core.Registry;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.core.registries.Registries;
import net.minecraft.resources.Identifier;
import net.minecraft.resources.ResourceKey;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.SoundType;
import net.minecraft.world.level.block.state.BlockBehaviour;
import net.minecraft.world.level.material.MapColor;

/**
 * Phase 2 block registrations using Minecraft 26.2 Identifier and Properties#setId.
 */
public final class ModBlocks {
    public static final Block KINETIC_HUB = registerBlock(
            "kinetic_hub",
            KineticHubBlock::new,
            BlockBehaviour.Properties.of()
                    .mapColor(MapColor.COLOR_GRAY)
                    .strength(3.0f, 6.0f)
                    .sound(SoundType.METAL)
                    .requiresCorrectToolForDrops()
    );

    public static final Block ANDESITE_GEAR_FRAME = registerBlock(
            "andesite_gear_frame",
            Block::new,
            BlockBehaviour.Properties.of()
                    .mapColor(MapColor.STONE)
                    .strength(2.5f, 5.0f)
                    .sound(SoundType.WOOD)
                    .requiresCorrectToolForDrops()
    );

    public static final Block GOLEM_DYNAMO_CASING = registerBlock(
            "golem_dynamo_casing",
            GolemDynamoBlock::new,
            BlockBehaviour.Properties.of()
                    .mapColor(MapColor.COLOR_ORANGE)
                    .strength(4.0f, 8.0f)
                    .sound(SoundType.COPPER)
                    .requiresCorrectToolForDrops()
    );

    private ModBlocks() {}

    private static Block registerBlock(
            String name,
            Function<BlockBehaviour.Properties, Block> factory,
            BlockBehaviour.Properties properties) {
        Identifier id = YourCreateAddon.id(name);
        ResourceKey<Block> key = ResourceKey.create(Registries.BLOCK, id);
        return Registry.register(BuiltInRegistries.BLOCK, key, factory.apply(properties.setId(key)));
    }

    public static void register() {
        YourCreateAddon.LOGGER.info("Registered addon blocks for {}.", YourCreateAddon.MOD_ID);
    }
}
