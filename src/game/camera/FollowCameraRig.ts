import { TYPES } from '@/engine/di/Symbols';
import type { Entity } from '@/engine/world/Entity';
import type { CameraRig } from '@engine/render/CameraRig';
import type { Viewport } from '@engine/render/Viewport';
import { inject, injectable } from 'inversify';
import * as THREE from 'three';
import { PlayerState } from '../entities/player/Player.state';
import type { EntityListener } from '@/engine/world/World';

@injectable()
export class FollowCameraRig implements CameraRig, EntityListener {
    private readonly cleanupMethods: (() => void)[] = [];
    private player: THREE.Object3D | null = null;

    public readonly camera: THREE.PerspectiveCamera;
    public readonly offset = new THREE.Vector3(0, 0.4, 4);
    public sensitivity = 0.005;
    public maxPitch = THREE.MathUtils.degToRad(85);
    public damping = 25;

    private mouseMovementX = 0;
    private mouseMovementY = 0;

    private yaw = 0;
    private pitch = 0;
    private targetYaw = 0;
    private targetPitch = 0;

    constructor(
        @inject(TYPES.ContainerElement) container: HTMLElement,
        @inject(TYPES.Viewport) viewport: Viewport,
    ) {
        this.camera = new THREE.PerspectiveCamera(60, 1, 1, 60000);
        this.cleanupMethods.push(viewport.subscribe(this));

        const onMouseMove = (e: MouseEvent) => {
            if (!(document.pointerLockElement === container)) return;
            this.mouseMovementX += e.movementX;
            this.mouseMovementY += e.movementY;
        };

        const onClick = () => {
            container
                .requestPointerLock()
                .catch(() => console.warn('Request to lock the pointer was rejected'));
        };

        container.addEventListener('click', onClick);
        this.cleanupMethods.push(() => {
            container.removeEventListener('click', onClick);
        });
        container.addEventListener('mousemove', onMouseMove);
        this.cleanupMethods.push(() => {
            container.removeEventListener('mousemove', onMouseMove);
        });
    }

    public update(dt: number): void {
        // mouse

        this.targetYaw -= this.mouseMovementX * this.sensitivity;
        this.targetPitch -= this.mouseMovementY * this.sensitivity;

        this.mouseMovementX = 0;
        this.mouseMovementY = 0;

        // so camera cannot go upside down from constant up/down turning
        this.targetPitch = THREE.MathUtils.clamp(
            this.targetPitch,
            -this.maxPitch,
            this.maxPitch,
        );

        // damp multiplies exponent interpolation function by dt, not needed by lerp in fixed update
        this.pitch = THREE.MathUtils.damp(this.pitch, this.targetPitch, this.damping, dt);
        this.yaw = THREE.MathUtils.damp(this.yaw, this.targetYaw, this.damping, dt);

        // YXZ so camera sideways stays horizontal
        this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');

        // follow player
        if (!this.player) return;
        const cameraVector = this.offset
            .clone()
            .applyQuaternion(this.camera.quaternion)
            .add(this.player.position);

        this.camera.position.copy(cameraVector);
    }

    public resize(width: number, height: number): void {
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
    }

    public dispose(): void {
        for (const method of this.cleanupMethods) {
            method();
        }
    }

    onSpawn(entity: Entity): void {
        if (!entity.get(PlayerState)) return;

        const obj = entity.get(THREE.Object3D);
        if (!obj) return;

        this.player = obj;

        entity.onDestroy(() => {
            if (this.player === obj) this.player = null; // different player spawning takes precendence
        });
    }
}
