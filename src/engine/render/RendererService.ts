import * as THREE from 'three';
import type { ResizeListener, Viewport } from './Viewport';
import { inject, injectable } from 'inversify';
import { TYPES } from '@engine/di/Symbols';

@injectable()
export class RendererService implements ResizeListener {
    public readonly instance: THREE.WebGLRenderer;

    constructor(
        @inject(TYPES.ContainerElement) container: HTMLElement,
        @inject(TYPES.Viewport) viewport: Viewport,
    ) {
        this.instance = new THREE.WebGLRenderer({
            antialias: true,
            powerPreference: 'high-performance',
        });

        this.instance.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.instance.setSize(window.innerWidth, window.innerHeight);
        this.instance.toneMapping = THREE.ACESFilmicToneMapping;
        this.instance.toneMappingExposure = 1.0;

        container.appendChild(this.instance.domElement);
        viewport.subscribe(this);
    }

    public resize(width: number, height: number): void {
        this.instance.setSize(width, height);
        this.instance.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    }

    public render(scene: THREE.Scene, camera: THREE.Camera): void {
        this.instance.render(scene, camera);
    }

    public setAnimationLoop(callback: ((time: number) => void) | null) {
        this.instance.setAnimationLoop(callback);
    }

    public dispose(): void {
        this.instance.dispose();
    }
}
