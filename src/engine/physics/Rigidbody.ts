import type { Vector3 } from 'three';

export interface Rigidbody {
    position: Vector3;
    velocity: Vector3;
    mass: number;
}
