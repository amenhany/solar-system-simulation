import type { Entity } from '@/engine/world/Entity';
import type { World } from '@/engine/world/World';
import { CelestialBody } from '@/game/physics/CelestialBody';
import * as THREE from 'three';

export type PlanetArgs = {
    name: string;
    color: number;
    radius: number;
    surfaceGravity: number;
    position: THREE.Vector3;
    velocity: THREE.Vector3;
};

export function createPlanet(
    // assets: AssetStore,
    world: World,
    options: PlanetArgs,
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
        new THREE.MeshStandardMaterial({ color: options.color }),
    );

    return world.spawn(options.name, body, mesh);
}
