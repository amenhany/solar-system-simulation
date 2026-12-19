import * as THREE from 'three';
import { injectable } from 'inversify';
import { BaseScene } from '@engine/scene/SceneManager';

@injectable()
export class SolarSystemScene extends BaseScene {
    public init(): Promise<void> | void {
        const mesh = new THREE.Mesh(
            new THREE.BoxGeometry(),
            new THREE.MeshNormalMaterial(),
        );

        this.scene.add(mesh);
    }
    public dispose(): void {}
}
