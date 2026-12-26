import type { Entity } from '@/engine/world/Entity';

import type { GenericPlanetOpts } from '../planet/Planet.prefab';
import * as THREE from 'three';
import type { World } from '@/engine/world/World';
import { CelestialBody } from '@/game/physics/CelestialBody';
import { createSphere } from '../planet/Sphere.prefab';

type SunOpts = GenericPlanetOpts & {
    name: string;
    color: number;
    brightness: number;
    light: {
        intensity: number;
        color: number;
    };
};

export function createSun(
    // assets: AssetStore,
    world: World,
    options: SunOpts,
): Entity {
    const body = new CelestialBody(
        options.radius,
        options.surfaceGravity,
        options.spinSpeed,
        options.position,
        options.velocity,
        options.orientation ?? new THREE.Quaternion(),
    );

    const mesh = new THREE.Mesh(
        createSphere(options.radius),
        new THREE.MeshBasicMaterial({
            color: new THREE.Color(options.color).multiplyScalar(options.brightness),
        }), // basic material as it emits light, shouldn't be dark
    );

    const light = new THREE.PointLight(
        options.light.color,
        options.light.intensity,
        0,
        0,
    );

    light.castShadow = true;
    light.shadow.camera.near = 800;
    light.shadow.camera.far = 30000;
    light.shadow.mapSize.set(2048, 2048);

    mesh.add(light);

    return world.spawn(options.name, body, mesh);
}
