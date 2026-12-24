import type { AssetStore } from '@/engine/assets/AssetStore';
import type { World } from '@/engine/world/World';
import { createPlanet, type GenericPlanetOpts } from './Planet.prefab';
import * as THREE from 'three';
import moonUrl from '@game/assets/textures/2k_moon.jpg?url';

export async function createMoon(
    assets: AssetStore,
    world: World,
    options: GenericPlanetOpts,
) {
    const texture = await assets.loadTexture(moonUrl);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;

    const material = new THREE.MeshStandardMaterial({ map: texture });

    return createPlanet(world, { name: 'moon', material, ...options });
}
