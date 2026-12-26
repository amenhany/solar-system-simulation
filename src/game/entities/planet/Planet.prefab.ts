import type { Entity } from '@/engine/world/Entity';
import type { World } from '@/engine/world/World';
import { CelestialBody } from '@/game/physics/CelestialBody';
import * as THREE from 'three';
import { createSphere } from './Sphere.prefab';

export type GenericPlanetOpts = {
    radius: number;
    surfaceGravity: number;
    spinSpeed: number;
    position: THREE.Vector3;
    velocity: THREE.Vector3;
    orientation?: THREE.Quaternion;
    flightHeight?: number;
};

type PlanetOpts = GenericPlanetOpts & {
    name: string;
    material: THREE.Material;
    mesh?: THREE.Mesh;
};

export function createPlanet(
    world: World,
    options: PlanetOpts,
    ...components: object[]
): Entity {
    const body = new CelestialBody(
        options.radius,
        options.surfaceGravity,
        options.spinSpeed,
        options.position,
        options.velocity,
        options.orientation ?? new THREE.Quaternion(),
        options.flightHeight,
    );

    const mesh =
        options.mesh ?? new THREE.Mesh(createSphere(options.radius), options.material);

    mesh.castShadow = true;

    return world.spawn(options.name, body, mesh, ...components);
}
