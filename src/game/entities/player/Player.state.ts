import { Vector3 } from 'three';

export class PlayerState {
    public flying = false;
    public speed = 200;
    public sprintSpeed = 1000;
    public turnSpeed = 8;
    public friction = 8; // lol
    public fallDamping = 0; // 5
    public flyVector = new Vector3();
}
