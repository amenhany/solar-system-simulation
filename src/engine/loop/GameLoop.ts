import { inject, injectable } from 'inversify';
import { TYPES } from '../di/Symbols';
// import type { PhysicsService } from '../physics/PhysicsService';
import type { RendererService } from '../render/RendererService';
import type { SceneManager } from '../scene/SceneManager';
import * as THREE from 'three';
import type { Scheduler } from './Scheduler';
import { Phase } from './System';
import type { PhysicsConfig } from '../physics/PhysicsConfig';

@injectable()
export class GameLoop {
    private readonly timer = new THREE.Timer();

    constructor(
        @inject(TYPES.RendererService) private readonly renderer: RendererService,
        @inject(TYPES.Scheduler) private readonly scheduler: Scheduler,
        @inject(TYPES.SceneManager) private readonly sceneMgr: SceneManager,
        @inject(TYPES.PhysicsConfig) private readonly config: PhysicsConfig,
    ) {
        this.timer.connect(document);
    }

    public start(): void {
        const dt = this.config.fixedTimeStep;
        let acc = 0;

        this.renderer.setAnimationLoop((timestamp) => {
            if (!this.sceneMgr.scene || !this.sceneMgr.cameraRig) return;
            this.timer.update(timestamp);

            const delta = this.timer.getDelta();
            acc += Math.min(delta, 0.25); // clamp to stop physics steps accumulating and slowing frames

            while (acc >= dt) {
                this.scheduler.run(Phase.Fixed, { dt, alpha: 0 });
                acc -= dt;
            }
            const alpha = this.config.interpolation ? acc / dt : 1;

            this.sceneMgr.cameraRig.update(delta);

            this.scheduler.run(Phase.Render, { dt: delta, alpha });
            this.renderer.render(this.sceneMgr.scene, this.sceneMgr.cameraRig.camera);
        });
    }
}
