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

    get spinAxis(): Vector3 {
        return new Vector3(0, 1, 0).applyQuaternion(this.orientation);
    }

    velocityAt(point: Vector3): Vector3 {
        const fromCenter = point.clone().sub(this.position);
        return this.spinAxis
            .multiplyScalar(this.spinSpeed)
            .cross(fromCenter)
            .add(this.velocity);
    }
}
