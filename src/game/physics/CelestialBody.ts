import { Rigidbody } from '@/engine/physics/Rigidbody';
import { Quaternion, Vector3 } from 'three';
import { Universe } from './Universe';

export class CelestialBody extends Rigidbody {
    radius: number;
    surfaceGravity: number;
    spinSpeed: number; // rad/s
    flightHeight: number;

    constructor(
        radius: number,
        surfaceGravity: number,
        spinSpeed: number,
        initialPosition: Vector3,
        initialVelocity: Vector3,
        initialOrientation: Quaternion,
        flightHeight = 0,
    ) {
        super(
            (surfaceGravity * radius * radius) / Universe.G,
            initialPosition,
            initialVelocity,
            initialOrientation,
        );

        this.radius = radius;
        this.surfaceGravity = surfaceGravity;
        this.spinSpeed = spinSpeed;
        this.flightHeight = flightHeight;
    }
}
