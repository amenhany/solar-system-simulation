import { TYPES } from '@/engine/di/Symbols';
import type { Entity } from '@/engine/world/Entity';
import type { CameraRig } from '@engine/render/CameraRig';
import type { Viewport } from '@engine/render/Viewport';
import { inject, injectable } from 'inversify';
import * as THREE from 'three';
import { PlayerState } from '../entities/player/Player.state';
import type { EntityListener } from '@/engine/world/World';
import { Surroundings } from '../entities/player/Player.surroundings';

type Player = {
    object: THREE.Object3D;
    state: PlayerState;
    surroundings: Surroundings;
};

@injectable()
export class FollowCameraRig implements CameraRig, EntityListener {
    private readonly cleanupMethods: (() => void)[] = [];
    private player: Player | null = null;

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
        if (this.player) this.player.object.visible = !this._zoomed;

        // mouse, slowed down while zoomed so aiming stays precise
        const sensitivity = this.sensitivity * (this.camera.fov / this.fov);

        const share = 1 - Math.exp(-this.damping * dt);
        const moveX = this.mouseMovementX * share;
        const moveY = this.mouseMovementY * share;
        this.mouseMovementX -= moveX;
        this.mouseMovementY -= moveY;

        // follow player
        if (!this.player) return;
        this.turnView(this.player, moveX * sensitivity, moveY * sensitivity);
        this.camera.quaternion.copy(this.player.state.view);

        const cameraVector = this.offset
            .clone()
            .applyQuaternion(this.camera.quaternion)
            .add(this.player.object.position);

        this.camera.position.copy(cameraVector);
    }

    private turnView({ state, surroundings }: Player, x: number, y: number): void {
        const { view } = state;
        const up = surroundings.up.clone().applyQuaternion(view.clone().invert());

        const pitch = Math.asin(THREE.MathUtils.clamp(-up.z, -1, 1));
        const limit = Math.max(this.maxPitch, Math.abs(pitch));
        const newPitch = THREE.MathUtils.clamp(pitch - y, -limit, limit);

        const sideAxis = new THREE.Vector3(0, Math.hypot(up.x, up.y), up.z);
        const pitchAxis = new THREE.Vector3(1, 0, 0);
        const turn = new THREE.Quaternion();

        view.multiply(turn.setFromAxisAngle(sideAxis, -x));
        view.multiply(turn.setFromAxisAngle(pitchAxis, newPitch - pitch));
        view.normalize();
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
        const state = entity.get(PlayerState);
        const surroundings = entity.get(Surroundings);
        const object = entity.get(THREE.Object3D);
        if (!state || !surroundings || !object) return;

        const player = { object, state, surroundings };
        this.player = player;

        entity.onDestroy(() => {
            if (this.player === player) this.player = null;
        });
    }
}
