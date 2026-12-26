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
import { Soundtrack, SoundtrackSystem } from '../audio/Soundtrack';
import idleTrackUrl from '@game/assets/audio/Idle.ogg?url';
import sunTrackUrl from '@game/assets/audio/Travelers.ogg?url';
import { createAsteroid } from '../entities/planet/Asteroid.prefab';
import { PlayerSoundSystem } from '../entities/player/Player.sounds';
import { SurroundingsSystem } from '../entities/player/Player.surroundings';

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
        @inject(SoundtrackSystem) soundtrackSystem: SoundtrackSystem,
        @inject(PlayerSoundSystem) playerSounds: PlayerSoundSystem,
        @inject(SurroundingsSystem) surroundingsSystem: SurroundingsSystem,
    ) {
        super(
            celestial,
            views,
            controller,
            animation,
            defaultCameraRig,
            earthEffectsSystem,
            soundtrackSystem,
            playerSounds,
            surroundingsSystem,
        );
    }

    public async init(): Promise<void> {
        await createPlayer(this.assets, this.world, {
            position: new THREE.Vector3(-24494, 230, 0),
            velocity: new THREE.Vector3(0, 0, 70.23),
            scale: 0.1,
        });

        const sunRadius = 1500;
        const sun = createSun(this.world, {
            name: 'sun',
            color: 0xffaa44,
            brightness: 12,
            radius: sunRadius,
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
        const earthFlightHeight = 64.4;
        const earth = await createEarth(this.assets, this.world, {
            radius: earthRadius,
            surfaceGravity: 8,
            spinSpeed: 0.026,
            position: new THREE.Vector3(-24494, 0, 0),
            velocity: new THREE.Vector3(0, 0, 70.23),
            sunPosition,
            cloudSpeed: 0.005,
            flightHeight: earthFlightHeight,
        });

        await createMoon(this.assets, this.world, {
            radius: 50,
            surfaceGravity: 3,
            spinSpeed: 0.0196,
            position: new THREE.Vector3(-23549, 0, 0),
            velocity: new THREE.Vector3(0, 0, 51.4),
            flightHeight: 30,
        });
        // Full moon: position: new THREE.Vector3(-25439, 0, 0), velocity: new THREE.Vector3(0, 0, 89.06),

        await createAsteroid(this.world, {
        radius: 50,
        surfaceGravity: 1,
        spinSpeed: 0.3,
        position: new THREE.Vector3(-24994, 0, 0),
        velocity: new THREE.Vector3(0, 0, 95.5), // Earth's 70.23 + about 25.3 orbital speed
        });

        const earthPosition = earth.get(THREE.Object3D)!.position;
        const atmosphere = new AtmospherePass(earthPosition, earthRadius, sunPosition, {
            atmosphereRadius: earthRadius + earthFlightHeight,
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

        // last, so the music does not start before the scene is ready
        const [idleTrack, sunTrack] = await Promise.all([
            this.assets.loadAudio(idleTrackUrl),
            this.assets.loadAudio(sunTrackUrl),
        ]);
        this.world.spawn(
            'soundtrack',
            new Soundtrack(idleTrack, sunTrack, sun.get(THREE.Object3D)!, sunRadius),
        );
    }

    public dispose(): void {
        super.dispose();
        this.assets.dispose();
    }
}
