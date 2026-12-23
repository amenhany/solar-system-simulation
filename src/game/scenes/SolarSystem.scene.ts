import * as THREE from 'three';
import { inject, injectable } from 'inversify';
import { BaseScene } from '@engine/scene/SceneManager';
import { CelestialSystem } from '@game/physics/CelestialSystem';
import { ViewSyncSystem } from '@engine/render/ViewSyncSystem';
import { CelestialBody } from '@game/physics/CelestialBody';
import type { Entity } from '@engine/world/Entity';
import playerUrl from '@game/assets/models/player.glb?url';
import { AssetStore } from '@/engine/assets/AssetStore';

type PlanetArgs = {
    name: string;
    color: number;
    radius: number;
    surfaceGravity: number;
    position: THREE.Vector3;
    velocity: THREE.Vector3;
};

type SunArgs = PlanetArgs & {
    intensity: number;
};

@injectable()
export class SolarSystemScene extends BaseScene {
    constructor(
        @inject(CelestialSystem) celestial: CelestialSystem,
        @inject(ViewSyncSystem) views: ViewSyncSystem,
        @inject(AssetStore) private readonly assets: AssetStore,
    ) {
        super(celestial, views);
    }

    public async init(): Promise<void> {
        const playerModel = await this.assets.loadModel(playerUrl);
        const first = this.assets.instantiate(playerModel);
        first.position.setX(-4);
        first.scale.set(0.1, 0.1, 0.1);
        const second = this.assets.instantiate(playerModel);
        second.position.setX(-4);
        second.position.setY(-3);
        second.scale.set(0.1, 0.1, 0.1);
        // second.getObjectByName('000_NULL')?.rotateZ(1);

        let haloMesh = null;
        let earringMesh = null;
        first.traverse((child) => {
            // Find the halo and Potara earring regardless of how glTF sanitized the dots
            if (child.name.includes('GIMMICK-BIND01')) {
                haloMesh = child;
                haloMesh.visible = false; // Hide halo by default
            }
            if (child.name.includes('EQUIPMENT01')) {
                earringMesh = child;
                earringMesh.visible = false; // Hide Potara earring by default
            }
        });

        this.world.spawn('player', first);
        this.world.spawn('player', second);

        this.createSun({
            name: 'sun',
            color: 0xffcc33,
            radius: 1,
            surfaceGravity: 20,
            position: new THREE.Vector3(0, 0, 0),
            velocity: new THREE.Vector3(),
            intensity: 10,
        });

        this.createPlanet({
            name: 'planet',
            color: 0x4488ff,
            radius: 0.25,
            surfaceGravity: 0.1,
            position: new THREE.Vector3(5, 0, 0),
            velocity: new THREE.Vector3(0, 2, 0),
        });

        this.scene.add(new THREE.AmbientLight(0xffffff, 0.2));
    }

    private createPlanet(args: PlanetArgs): Entity {
        const body = new CelestialBody(
            args.radius,
            args.surfaceGravity,
            args.position,
            args.velocity,
            new THREE.Quaternion(),
        );

        const mesh = new THREE.Mesh(
            new THREE.SphereGeometry(args.radius, 32, 16),
            new THREE.MeshStandardMaterial({ color: args.color }),
        );

        return this.world.spawn(args.name, body, mesh);
    }

    private createSun(args: SunArgs): Entity {
        const entity = this.createPlanet(args);

        const light = new THREE.PointLight(args.color, args.intensity, 0, 0);
        light.position.set(args.position.x, args.position.y, args.position.z);
        this.scene.add(light);

        return entity;
    }

    public dispose(): void {
        super.dispose();
        this.assets.dispose();
    }
}
