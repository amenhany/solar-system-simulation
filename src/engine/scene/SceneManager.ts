import * as THREE from 'three';
import type { CameraRig } from '@engine/render/CameraRig';
import { injectable } from 'inversify';
import { World } from '../world/World';

export abstract class BaseScene {
    public readonly scene = new THREE.Scene();
    protected readonly world = new World();

    public abstract init(): Promise<void> | void;
    public dispose(): void {
        this.world.clear();
        this.scene.clear();
    }
}

@injectable()
export class SceneManager {
    private activeScene: BaseScene | null = null;
    private activeCameraRig: CameraRig | null = null;

    public get scene(): THREE.Scene | null {
        return this.activeScene ? this.activeScene.scene : null;
    }

    public get cameraRig(): CameraRig | null {
        return this.activeCameraRig;
    }

    public async setScene(scene: BaseScene) {
        this.activeScene?.dispose();
        this.activeScene = null;

        await scene.init();
        this.activeScene = scene;
    }

    public setCameraRig(cameraRig: CameraRig) {
        this.activeCameraRig?.dispose();
        this.activeCameraRig = cameraRig;
    }
}
