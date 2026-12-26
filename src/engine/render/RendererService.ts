import * as THREE from 'three';
import type { ResizeListener, Viewport } from './Viewport';
import { inject, injectable } from 'inversify';
import { TYPES } from '@engine/di/Symbols';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import type { Pass } from 'three/addons/postprocessing/Pass.js';
import { CameraPass } from './CameraPass';
import { FXAAPass } from 'three/addons/postprocessing/FXAAPass.js';

@injectable()
export class RendererService implements ResizeListener {
    public readonly instance: THREE.WebGLRenderer;
    private readonly composer: EffectComposer;
    private readonly renderPass: RenderPass;
    private readonly outputPass: OutputPass;
    private readonly fxaaPass: FXAAPass;
    private cameraPasses: CameraPass[] = [];

    constructor(
        @inject(TYPES.ContainerElement) container: HTMLElement,
        @inject(TYPES.Viewport) viewport: Viewport,
    ) {
        this.instance = new THREE.WebGLRenderer({
            powerPreference: 'high-performance',
        });

        this.instance.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.instance.setSize(window.innerWidth, window.innerHeight);
        this.instance.toneMapping = THREE.ACESFilmicToneMapping;
        this.instance.toneMappingExposure = 1.0;

        const target = new THREE.WebGLRenderTarget(
            window.innerWidth,
            window.innerHeight,
            {
                type: THREE.HalfFloatType,
                // samples: 4,
                depthTexture: new THREE.DepthTexture(
                    window.innerWidth,
                    window.innerHeight,
                ),
            },
        );

        this.instance.shadowMap.enabled = true;

        this.composer = new EffectComposer(this.instance, target);
        this.composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        this.renderPass = new RenderPass(new THREE.Scene(), new THREE.Camera()); // i hate this but it is what it is
        this.composer.addPass(this.renderPass);

        this.outputPass = new OutputPass();
        this.composer.addPass(this.outputPass);

        this.fxaaPass = new FXAAPass();
        this.composer.addPass(this.fxaaPass);

        container.appendChild(this.instance.domElement);
        viewport.subscribe(this);
    }

    public resize(width: number, height: number): void {
        this.instance.setSize(width, height);
        this.instance.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        this.composer.setSize(width, height);
        this.composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    }

    public render(scene: THREE.Scene, camera: THREE.Camera): void {
        this.renderPass.scene = scene;
        this.renderPass.camera = camera;

        for (const pass of this.cameraPasses) {
            pass.setCamera(camera);
        }

        this.composer.render();
    }

    public setAnimationLoop(callback: ((time: number) => void) | null) {
        this.instance.setAnimationLoop(callback);
    }

    public setEffects(effects: readonly Pass[]) {
        this.composer.passes = [
            this.renderPass,
            ...effects,
            this.outputPass,
            this.fxaaPass,
        ];
        this.composer.setPixelRatio(this.instance.getPixelRatio());
        this.cameraPasses = effects.filter((e) => e instanceof CameraPass);
    }

    public dispose(): void {
        this.fxaaPass.dispose();
        this.outputPass.dispose();
        this.renderPass.dispose();
        this.composer.dispose();
        this.instance.dispose();
    }
}
