import { Rigidbody } from '@/engine/physics/Rigidbody';
import { Quaternion, Vector3 } from 'three';
import { Universe } from './Universe';

export class CelestialBody extends Rigidbody {
    radius: number;
    surfaceGravity: number;

    constructor(
        radius: number,
        surfaceGravity: number,
        initialPosition: Vector3,
        initialVelocity: Vector3,
        initialOrientation: Quaternion,
    ) {
        super(
            (surfaceGravity * radius * radius) / Universe.G,
            initialPosition,
            initialVelocity,
            initialOrientation,
        );

        this.radius = radius;
        this.surfaceGravity = surfaceGravity;
    }
}
