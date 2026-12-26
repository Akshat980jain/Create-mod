package com.yourname.your_create_addon.block;

import com.yourname.your_create_addon.YourCreateAddon;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.state.BlockBehaviour;

/**
 * Casing block for golem-powered rotational generators described in Phase 7
 * of the Create Fabric 26.2 port plan.
 */
public class GolemDynamoBlock extends Block {
    public GolemDynamoBlock(BlockBehaviour.Properties properties) {
        super(properties);
    }

    public int getBaseStressCapacity() {
        return YourCreateAddon.getConfig().golemStressCapacityPerUnit();
    }

    public int getMaxLinkedGolems() {
        return 4;
    }
}
