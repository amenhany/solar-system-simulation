import { Quaternion, Vector3 } from 'three';

export class PlayerState {
    // animation params
    public flying = false;
    public vertical = 0;
    public dashing = false;

    // movement params
    public speed = 200;
    public sprintSpeed = 1000;
    public turnSpeed = 8;
    public friction = 8; // lol
    public fallDamping = 0; // 5
    public flyVector = new Vector3();
    public readonly view = new Quaternion();
}
