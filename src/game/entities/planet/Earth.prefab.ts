import type { AssetStore } from '@/engine/assets/AssetStore';
import type { World } from '@/engine/world/World';
import { createPlanet, type GenericPlanetOpts } from './Planet.prefab';
import * as THREE from 'three';
import earthDayUrl from '@game/assets/textures/8k_earth_daymap.jpg?url';
import earthSurfaceUrl from '@game/assets/textures/4k_earth_bump_roughness_clouds.jpg?url';
import earthNormalUrl from '@game/assets/textures/8k_earth_normal_map.png?url';

export async function createEarth(
    assets: AssetStore,
    world: World,
    options: GenericPlanetOpts,
) {
    const [day, surface, normal] = await Promise.all([
        assets.loadTexture(earthDayUrl),
        assets.loadTexture(earthSurfaceUrl),
        assets.loadTexture(earthNormalUrl),
    ]);
    day.colorSpace = THREE.SRGBColorSpace;
    day.anisotropy = 8;
    surface.anisotropy = 8;
    normal.anisotropy = 8;

    const material = new THREE.MeshStandardMaterial({
        map: day,
        normalMap: normal,
        normalScale: new THREE.Vector2(10, 10),
        roughnessMap: surface,
    });

    return createPlanet(world, { name: 'earth', material, ...options });
}
