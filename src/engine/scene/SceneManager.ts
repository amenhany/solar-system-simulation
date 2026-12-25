import * as THREE from 'three';
import type { CameraRig } from '@engine/render/CameraRig';
import { inject, injectable } from 'inversify';
import { World, type EntityListener } from '../world/World';
import type { Entity } from '../world/Entity';
import { disposeObject } from '../render/disposeObject';
import type { Pass } from 'three/addons/postprocessing/Pass.js';
import { TYPES } from '../di/Symbols';
import type { RendererService } from '../render/RendererService';

export abstract class BaseScene implements EntityListener {
    public readonly scene = new THREE.Scene();
    protected readonly world = new World();
    public abstract readonly defaultCameraRig: CameraRig;
    protected readonly _effects: Pass[] = [];

    public get effects(): Pass[] {
        return [...this._effects];
    }

    constructor(...listeners: EntityListener[]) {
        this.world.subscribe(this);
        for (const listener of listeners) {
            this.world.subscribe(listener);
        }
    }

    public abstract init(): Promise<void> | void;
    public dispose(): void {
        this.world.clear();
        this.defaultCameraRig.dispose();
        this.scene.clear();

        for (const effect of this.effects) {
            effect.dispose();
        }
    }

    public onSpawn(entity: Entity): void {
        const mesh = entity.get(THREE.Object3D);
        if (!mesh) return;
        this.scene.add(mesh);
        entity.onDestroy(() => {
            this.scene.remove(mesh);
            disposeObject(mesh);
        });
    }
}

@injectable()
export class SceneManager {
    private activeScene: BaseScene | null = null;
    private activeCameraRig: CameraRig | null = null;

    constructor(
        @inject(TYPES.RendererService) private readonly renderer: RendererService,
    ) {}

    public get scene(): THREE.Scene | null {
        return this.activeScene ? this.activeScene.scene : null;
    }

    public get cameraRig(): CameraRig | null {
        return this.activeCameraRig;
    }

    public async setScene(
        scene: BaseScene,
        cameraRig: CameraRig = scene.defaultCameraRig,
    ) {
        this.activeScene?.dispose();
        this.activeScene = null;

        await scene.init();
        this.activeScene = scene;
        this.setCameraRig(cameraRig);
        this.renderer.setEffects(this.activeScene.effects);
    }

    public setCameraRig(cameraRig: CameraRig) {
        this.activeCameraRig = cameraRig;
    }
}
