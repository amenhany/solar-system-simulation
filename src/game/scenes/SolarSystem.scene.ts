import * as THREE from 'three';
import { inject, injectable } from 'inversify';
import { BaseScene } from '@engine/scene/SceneManager';
import { CelestialSystem } from '@game/physics/CelestialSystem';
import { ViewSyncSystem } from '@engine/render/ViewSyncSystem';
import { CelestialBody } from '@game/physics/CelestialBody';
import type { Entity } from '@engine/world/Entity';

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
        @inject(CelestialSystem) private readonly celestial: CelestialSystem,
        @inject(ViewSyncSystem) private readonly views: ViewSyncSystem,
    ) {
        super();
    }

    public init(): Promise<void> | void {
        this.createPlanet({
            name: 'sun',
            color: 0xffcc33,
            radius: 1,
            surfaceGravity: 20,
            position: new THREE.Vector3(0, 0, 0),
            velocity: new THREE.Vector3(),
        });

        this.createSun({
            name: 'planet',
            color: 0x4488ff,
            radius: 0.25,
            surfaceGravity: 0.1,
            position: new THREE.Vector3(5, 0, 0),
            velocity: new THREE.Vector3(0, 2, 0),
            intensity: 3,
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

        const entity = this.world.spawn(args.name);
        entity.add(body);
        entity.add(mesh);

        this.celestial.addSource(entity);
        this.views.attach(entity);

        this.scene.add(mesh);

        entity.onDestroy(() => {
            this.scene.remove(mesh);
            mesh.material.dispose();
            mesh.geometry.dispose();
        });

        return entity;
    }

    private createSun(args: SunArgs): Entity {
        const entity = this.createPlanet(args);

        const light = new THREE.PointLight(args.color, args.intensity, 0, 0);
        light.position.set(args.position.x, args.position.y, args.position.z);
        this.scene.add(light);

        return entity;
    }
}
