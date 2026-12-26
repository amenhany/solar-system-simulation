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
    public readonly fov = 60;
    public zoomFov = 20;
    public zoomDamping = 12;

    private _zoomed = false;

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
        this.camera = new THREE.PerspectiveCamera(this.fov, 1, 1, 60000);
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

        // hold right mouse to zoom
        const onMouseDown = (e: MouseEvent) => {
            if (e.button === 2) this._zoomed = true;
        };
        // on window so releasing outside the game still ends the zoom
        const onMouseUp = (e: MouseEvent) => {
            if (e.button === 2) this._zoomed = false;
        };
        const onBlur = () => {
            this._zoomed = false;
        };
        const onContextMenu = (e: Event) => e.preventDefault();

        container.addEventListener('mousedown', onMouseDown);
        container.addEventListener('contextmenu', onContextMenu);
        window.addEventListener('mouseup', onMouseUp);
        window.addEventListener('blur', onBlur);
        this.cleanupMethods.push(() => {
            container.removeEventListener('mousedown', onMouseDown);
            container.removeEventListener('contextmenu', onContextMenu);
            window.removeEventListener('mouseup', onMouseUp);
            window.removeEventListener('blur', onBlur);
        });

        container.addEventListener('click', onClick);
        this.cleanupMethods.push(() => {
            container.removeEventListener('click', onClick);
        });
        container.addEventListener('mousemove', onMouseMove);
        this.cleanupMethods.push(() => {
            container.removeEventListener('mousemove', onMouseMove);
        });
    }

    public get zoomed() {
        return this._zoomed;
    }

    public update(dt: number): void {
        // zoom
        const fov = THREE.MathUtils.damp(
            this.camera.fov,
            this._zoomed ? this.zoomFov : this.fov,
            this.zoomDamping,
            dt,
        );
        if (fov !== this.camera.fov) {
            this.camera.fov = fov;
            this.camera.updateProjectionMatrix();
        }
        // the player would fill the zoomed view
        if (this.player) this.player.visible = !this._zoomed;

        // mouse, slowed down while zoomed so aiming stays precise
        const sensitivity = this.sensitivity * (this.camera.fov / this.fov);

        this.targetYaw -= this.mouseMovementX * sensitivity;
        this.targetPitch -= this.mouseMovementY * sensitivity;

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
