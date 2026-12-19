import * as THREE from 'three';
import type { CameraRig } from '@engine/render/CameraRig';
import { inject, injectable } from 'inversify';
import { TYPES } from '@engine/di/Symbols';
import type { RendererService } from '@/engine/render/RendererService';

export abstract class BaseScene {
    public readonly scene = new THREE.Scene();

    public abstract init(): Promise<void> | void;
    public abstract dispose(): void;
}

@injectable()
export class SceneManager {
    private activeScene: BaseScene | null = null;
    private activeCameraRig: CameraRig | null = null;
    private readonly timer = new THREE.Timer();

    constructor(
        @inject(TYPES.RendererService) private readonly renderer: RendererService,
    ) {
        this.timer.connect(document);
    }

    public get camera(): THREE.Camera {
        if (!this.activeCameraRig) throw new Error('No active camera rig.');
        return this.activeCameraRig.camera;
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

    public start(): void {
        this.renderer.setAnimationLoop((timestamp) => {
            if (!this.activeScene || !this.activeCameraRig) return;

            this.timer.update(timestamp);
            this.activeCameraRig.update(this.timer.getDelta());
            this.renderer.render(this.activeScene.scene, this.activeCameraRig.camera);
        });
    }
}
