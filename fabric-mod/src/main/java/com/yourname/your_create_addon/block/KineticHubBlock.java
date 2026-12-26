package com.yourname.your_create_addon.block;

import com.yourname.your_create_addon.YourCreateAddon;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.state.BlockBehaviour;

/**
 * Starter structural node designed to connect addon contraptions and villager
 * workstations to a Create Fly kinetic network.
 */
public class KineticHubBlock extends Block {
    public KineticHubBlock(BlockBehaviour.Properties properties) {
        super(properties);
    }

    public float getTargetRpm() {
        return YourCreateAddon.getConfig().baseHubRpm();
    }

    public int getStressImpactPerRpm() {
        return 4;
    }
}
