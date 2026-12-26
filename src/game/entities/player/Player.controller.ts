import { Phase, type FrameContext, type System } from '@engine/loop/System';
import { Rigidbody } from '@engine/physics/Rigidbody';
import type { Entity } from '@engine/world/Entity';
import type { EntityListener } from '@engine/world/World';
import { inject, injectable } from 'inversify';
import { PlayerState } from './Player.state';
import { Matrix4, Vector3 } from 'three';
import { InputActions } from '@engine/input/InputActions';
import type { Action } from '@game/input/actions';
import { TYPES } from '@/engine/di/Symbols';
import type { SceneManager } from '@/engine/scene/SceneManager';
import { Surroundings } from './Player.surroundings';

type Player = {
    body: Rigidbody;
    state: PlayerState;
    surroundings: Surroundings;
};

@injectable()
export class PlayerController implements System, EntityListener {
    phase = Phase.Fixed;
    private player: Player | null = null;

    constructor(
        @inject(InputActions) private readonly input: InputActions<Action>,
        @inject(TYPES.SceneManager) private readonly scenes: SceneManager,
    ) {}

    onSpawn(entity: Entity): void {
        const state = entity.get(PlayerState);
        if (!state) return;

        const body = entity.get(Rigidbody);
        if (!body) return;

        const surroundings = entity.get(Surroundings);
        if (!surroundings) return;

        const player = { body, state, surroundings };
        this.player = player;

        entity.onDestroy(() => {
            if (this.player === player) this.player = null; // different player spawning takes precendence
        });
    }

    update({ dt }: FrameContext): void {
        const camera = this.scenes.cameraRig?.camera;
        if (!camera) return;
        if (!this.player) return;

        const lookVector = new Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
        const sideVector = new Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
        const upVector = new Vector3(0, 1, 0).applyQuaternion(
            this.player.body.orientation,
        );

        const forwardInput = this.input.axis('moveBackward', 'moveForward');
        const sidewaysInput = this.input.axis('moveLeft', 'moveRight');
        const verticalInput = this.input.axis('moveDown', 'moveUp');

        const isDashing = this.input.isHeld('sprint');

        const targetDirection = lookVector
            .multiplyScalar(forwardInput)
            .add(sideVector.multiplyScalar(sidewaysInput))
            .normalize();

        this.player.state.vertical = verticalInput;

        // temporarily till we add different animations for sideways
        if (Math.abs(forwardInput) + Math.abs(sidewaysInput) === 0) {
            this.player.state.flying = false;
        } else {
            this.player.state.flying = true;

            const targetLook = this.player.body.orientation
                .clone()
                .setFromRotationMatrix(
                    new Matrix4().lookAt(
                        targetDirection,
                        new Vector3(),
                        new Vector3(0, 1, 0),
                    ),
                );

            this.player.body.orientation.slerp(
                targetLook,
                dt * this.player.state.turnSpeed,
            );

            // fade out the old gravity pull from the outdated position when user input
            // so basically if player inputs small amount then still close to original position = same pull
            // but if player moves far (long input) then the old pull fades out
            if (this.player.state.fallDamping) {
                const fall = this.player.body.velocity
                    .clone()
                    .sub(this.player.state.flyVector);
                this.player.body.velocity.sub(
                    fall.multiplyScalar(dt * this.player.state.fallDamping),
                );
            }
        }
        this.player.state.dashing = isDashing && this.player.state.flying;

        targetDirection.add(upVector.multiplyScalar(verticalInput)).normalize();

        const speed = isDashing ? this.player.state.sprintSpeed : this.player.state.speed;
        targetDirection.multiplyScalar(speed);

        // move the player along with the planet
        this.player.body.velocity.sub(this.player.state.flyVector);
        if (this.player.surroundings.planet)
            this.player.body.velocity.lerp(
                this.player.surroundings.planet.velocityAt(this.player.body.position),
                this.player.surroundings.strength,
            );

        // the new fly vector is lerped towards the player's target direction and speed
        // const before = this.player.state.flyVector.clone();
        this.player.state.flyVector.lerp(
            targetDirection,
            dt * this.player.state.friction,
        );

        this.player.body.velocity.add(this.player.state.flyVector);

        // moves velocity in the direction the player wants which is the difference between the new and old fly vector
        // because the old fly is already in velocity (prevent accumulation)
        // this.player.body.velocity.add(this.player.state.flyVector.clone().sub(before));
    }
}
