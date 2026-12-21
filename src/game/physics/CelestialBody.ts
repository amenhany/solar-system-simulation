import type { Rigidbody } from '@/engine/physics/Rigidbody';
import { Vector3 } from 'three';
import { Universe } from './Universe';

export class CelestialBody implements Rigidbody {
    position: Vector3;
    velocity: Vector3;
    mass: number;
    radius: number;
    surfaceGravity: number;

    constructor(
        radius: number,
        surfaceGravity: number,
        initialPosition: Vector3,
        initialVelocity: Vector3,
    ) {
        this.position = initialPosition.clone();
        this.velocity = initialVelocity.clone();

        this.radius = radius;
        this.surfaceGravity = surfaceGravity;
        this.mass = (surfaceGravity * radius * radius) / Universe.G;
    }
}
