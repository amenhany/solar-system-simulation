import * as THREE from 'three';
import { inject, injectable } from 'inversify';
import { BaseScene } from '@engine/scene/SceneManager';
import { CelestialSystem } from '../physics/CelestialSystem';
import { ViewSyncSystem } from '@/engine/render/ViewSyncSystem';
import { CelestialBody } from '../physics/CelestialBody';

@injectable()
export class SolarSystemScene extends BaseScene {
    constructor(
        @inject(CelestialSystem) private readonly celestial: CelestialSystem,
        @inject(ViewSyncSystem) private readonly views: ViewSyncSystem,
    ) {
        super();
    }

    public init(): Promise<void> | void {
        const sun = new CelestialBody(
            1,
            20,
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(),
        );

        const planet = new CelestialBody(
            0.25,
            0.1,
            new THREE.Vector3(5, 0, 0),
            new THREE.Vector3(0, 2, 0),
        );

        this.celestial.addSource(sun);
        this.celestial.addBody(planet);

        this.scene.add(new THREE.AmbientLight(0xffffff, 0.2));
        this.scene.add(new THREE.PointLight(0xffffff, 3, 0, 0));

        this.spawnView(sun, 0xffcc33);
        this.spawnView(planet, 0x4488ff);
    }

    private spawnView(body: CelestialBody, color: number): void {
        const mesh = new THREE.Mesh(
            new THREE.SphereGeometry(1, 32, 16),
            new THREE.MeshStandardMaterial({ color }),
        );
        mesh.scale.setScalar(body.radius);
        this.scene.add(mesh);
        this.views.attach(body, mesh);
    }

    public dispose(): void {
        this.scene.clear();
    }
}
