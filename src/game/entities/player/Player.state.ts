import { Vector3 } from 'three';

export class PlayerState {
    public flying = false;
    public speed = 10;
    public turnSpeed = 8;
    public friction = 8; // lol
    public fallDamping = 5;
    public flyVector = new Vector3();
}
