import type { Quaternion, Vector3 } from 'three';

export class Rigidbody {
    protected _position: Vector3;
    protected _velocity: Vector3;
    protected _orientation: Quaternion;

    constructor(
        protected _mass: number,
        initialPosition: Vector3,
        initialVelocity: Vector3,
        initialOrientation: Quaternion,
    ) {
        this._position = initialPosition.clone();
        this._velocity = initialVelocity.clone();
        this._orientation = initialOrientation.clone();
    }

    public get position(): Vector3 {
        return this._position;
    }

    public get velocity(): Vector3 {
        return this._velocity;
    }

    public get orientation(): Quaternion {
        return this._orientation;
    }

    public get mass(): number {
        return this._mass;
    }
}
