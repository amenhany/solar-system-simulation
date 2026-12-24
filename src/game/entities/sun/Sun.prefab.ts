import type { Entity } from '@/engine/world/Entity';
import type { PlanetArgs } from '../planet/Planet.prefab';
import * as THREE from 'three';
import type { World } from '@/engine/world/World';
import { CelestialBody } from '@/game/physics/CelestialBody';

type SunArgs = PlanetArgs & {
    intensity: number;
};

export function createSun(
    // assets: AssetStore,
    world: World,
    options: SunArgs,
): Entity {
    const body = new CelestialBody(
        options.radius,
        options.surfaceGravity,
        options.position,
        options.velocity,
        new THREE.Quaternion(),
    );

    const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(options.radius, 32, 16),
        new THREE.MeshBasicMaterial({ color: options.color }), // emits light, shouldn't be dark
    );

    const light = new THREE.PointLight(options.color, options.intensity, 0, 0);
    mesh.add(light);

    return world.spawn(options.name, body, mesh);
}
