import * as THREE from 'three';
import { inject, injectable } from 'inversify';
import { BaseScene } from '@engine/scene/SceneManager';
import { CelestialSystem } from '@game/physics/CelestialSystem';
import { ViewSyncSystem } from '@engine/render/ViewSyncSystem';
import { AssetStore } from '@/engine/assets/AssetStore';
import { createPlayer } from '../entities/player/Player.prefab';
import { AnimationSystem } from '@/engine/animation/AnimationSystem';
import { PlayerController } from '../entities/player/Player.controller';
import { FollowCameraRig } from '../camera/FollowCameraRig';
import { createSun } from '../entities/sun/Sun.prefab';
import { createEarth } from '../entities/planet/earth/Earth.prefab';
import { createMoon } from '../entities/planet/Moon.prefab';
import { EarthEffectsSystem } from '../entities/planet/earth/Earth.effects';
import { loadSkybox } from '../environment/skybox';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { AtmospherePass } from '../entities/planet/atmosphere/AtmospherePass';

@injectable()
export class SolarSystemScene extends BaseScene {
    constructor(
        @inject(CelestialSystem) celestial: CelestialSystem,
        @inject(ViewSyncSystem) views: ViewSyncSystem,
        @inject(AssetStore) private readonly assets: AssetStore,
        @inject(PlayerController) controller: PlayerController,
        @inject(AnimationSystem) animation: AnimationSystem,
        @inject(FollowCameraRig) public readonly defaultCameraRig: FollowCameraRig,
        @inject(EarthEffectsSystem) earthEffectsSystem: EarthEffectsSystem,
    ) {
        super(
            celestial,
            views,
            controller,
            animation,
            defaultCameraRig,
            earthEffectsSystem,
        );
    }

    public async init(): Promise<void> {
        await createPlayer(this.assets, this.world, {
            position: new THREE.Vector3(-24494, 0, 300),
            velocity: new THREE.Vector3(32.66, 0, 70.23),
            scale: 0.1,
        });

        const sun = createSun(this.world, {
            name: 'sun',
            color: 0xffaa44,
            brightness: 12,
            radius: 1500,
            spinSpeed: 0,
            surfaceGravity: 50,
            position: new THREE.Vector3(0, 0, 0),
            velocity: new THREE.Vector3(),
            light: {
                intensity: 3,
                color: 0xfff4e5,
            },
        });

        const sunPosition = sun.get(THREE.Object3D)!.position; // we get it here to track its updating position

        const earthRadius = 200;
        const earth = await createEarth(this.assets, this.world, {
            radius: earthRadius,
            surfaceGravity: 8,
            spinSpeed: 0.026,
            position: new THREE.Vector3(-24494, 0, 0),
            velocity: new THREE.Vector3(0, 0, 70.23),
            sunPosition,
            cloudSpeed: 0.005,
        });

        await createMoon(this.assets, this.world, {
            radius: 50,
            surfaceGravity: 3,
            spinSpeed: 0.0196,
            position: new THREE.Vector3(-23549, 0, 0),
            velocity: new THREE.Vector3(0, 0, 51.4),
        });

        const earthPosition = earth.get(THREE.Object3D)!.position;
        const atmosphereFactor = 1.322;
        const atmosphere = new AtmospherePass(earthPosition, earthRadius, sunPosition, {
            atmosphereRadius: earthRadius * atmosphereFactor,
            scatteringStrength: 21.23,
            wavelengths: new THREE.Vector3(700, 530, 460),
            densityFalloff: 4.3,
            intensity: 0.6,
        });
        this._effects.push(atmosphere);

        const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.4, 0, 2);
        [1, 1, 0.15, 0, 0].forEach((weight, i) =>
            bloom.bloomTintColors[i].setScalar(weight),
        );
        this._effects.push(bloom);

        this.scene.add(new THREE.AmbientLight(0xffffff, 0.2));
        this.scene.background = await loadSkybox(this.assets);
    }

    public dispose(): void {
        super.dispose();
        this.assets.dispose();
    }
}
