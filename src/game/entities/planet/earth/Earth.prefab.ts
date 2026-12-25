import type { AssetStore } from '@/engine/assets/AssetStore';
import type { World } from '@/engine/world/World';
import { createPlanet, type GenericPlanetOpts } from '../Planet.prefab';
import { createSphere } from '../Sphere.prefab';
import { createEarthMaterial } from './Earth.material';
import * as THREE from 'three';
import earthDayUrl from '@game/assets/textures/8k_earth_daymap.jpg?url';
import earthNightUrl from '@game/assets/textures/4k_earth_nightmap.jpg?url';
import earthSpecularUrl from '@game/assets/textures/2k_earth_specular_map.png?url';
import earthNormalUrl from '@game/assets/textures/8k_earth_normal_map.png?url';
import cloudsUrl from '@game/assets/textures/4k_earth_clouds.jpg?url';
import waterUrl from '@game/assets/textures/waternormals.jpg?url';
import { EarthEffects } from './Earth.effects';

type EarthOpts = GenericPlanetOpts & {
    sunPosition: THREE.Vector3;
    cloudSpeed: number;
};

export async function createEarth(assets: AssetStore, world: World, options: EarthOpts) {
    const [day, night, specular, normal, clouds, ripples] = await Promise.all([
        assets.loadTexture(earthDayUrl),
        assets.loadTexture(earthNightUrl),
        assets.loadTexture(earthSpecularUrl),
        assets.loadTexture(earthNormalUrl),
        assets.loadTexture(cloudsUrl),
        assets.loadTexture(waterUrl),
    ]);

    const { material, uniforms } = createEarthMaterial({
        day,
        night,
        specular,
        normal,
        ripples,
        sunPosition: options.sunPosition,
    });

    clouds.anisotropy = 8;
    const cloudsMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        transparent: true,
        alphaMap: clouds,
        depthWrite: false, // does not hide atmosphere or other overlays
    });

    const mesh = new THREE.Mesh(createSphere(options.radius), material);
    const cloudMesh = new THREE.Mesh(createSphere(options.radius * 1.01), cloudsMaterial);
    mesh.add(cloudMesh);

    const orientation = new THREE.Quaternion().setFromAxisAngle(
        new THREE.Vector3(0, 0, 1),
        THREE.MathUtils.degToRad(-23.4),
    );

    const effects = new EarthEffects(cloudMesh, options.cloudSpeed, uniforms.uTime);

    return createPlanet(
        world,
        {
            name: 'earth',
            material,
            mesh,
            orientation,
            ...options,
        },
        effects,
    );
}
