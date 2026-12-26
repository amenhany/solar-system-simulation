import { AudioManager } from '@/engine/audio/AudioManager';
import { Phase, type System } from '@/engine/loop/System';
import { TYPES } from '@/engine/di/Symbols';
import type { SceneManager } from '@/engine/scene/SceneManager';
import type { Entity } from '@/engine/world/Entity';
import type { EntityListener } from '@/engine/world/World';
import { inject, injectable } from 'inversify';
import * as THREE from 'three';
import { FollowCameraRig } from '../camera/FollowCameraRig';

const FADE_SECONDS = 1.5;

// how far outside the sun's edge the screen centre may be, the second is larger
// so the music does not flicker when aiming right at the limit
const AIM_MARGIN = THREE.MathUtils.degToRad(4);
const AIM_RELEASE_MARGIN = THREE.MathUtils.degToRad(6);

export class Soundtrack {
    constructor(
        public readonly idle: AudioBuffer,
        public readonly sun: AudioBuffer,
        public readonly sunObject: THREE.Object3D,
        public readonly sunRadius: number,
    ) {}
}

type Playing = {
    tracks: Soundtrack;
    idle: THREE.Audio;
    sun: THREE.Audio | null; // only while the player is looking at the sun
};

@injectable()
export class SoundtrackSystem implements System, EntityListener {
    phase = Phase.PreRender;
    private playing: Playing | null = null;
    private readonly forward = new THREE.Vector3();
    private readonly toSun = new THREE.Vector3();

    constructor(
        @inject(AudioManager) private readonly audio: AudioManager,
        @inject(TYPES.SceneManager) private readonly scenes: SceneManager,
    ) {}

    onSpawn(entity: Entity): void {
        const tracks = entity.get(Soundtrack);
        if (!tracks) return;

        const idle = this.audio.play(tracks.idle, { loop: true, bus: 'music' });
        const playing: Playing = { tracks, idle, sun: null };
        this.playing = playing;

        entity.onDestroy(() => {
            playing.idle.stop();
            playing.sun?.stop();
            if (this.playing === playing) this.playing = null;
        });
    }

    update(): void {
        const playing = this.playing;
        if (!playing) return;

        const onSun = this.isZoomedOnSun(playing);
        if (onSun === (playing.sun !== null)) return;

        if (onSun) {
            // a new sound each time, so the track starts from the beginning
            playing.sun = this.audio.play(playing.tracks.sun, {
                loop: true,
                volume: 0,
                bus: 'music',
            });
            this.audio.fade(playing.sun, 1, FADE_SECONDS);
            this.audio.fade(playing.idle, 0, FADE_SECONDS);
        } else {
            this.audio.fade(playing.sun!, 0, FADE_SECONDS);
            playing.sun!.stop(FADE_SECONDS);
            playing.sun = null;
            this.audio.fade(playing.idle, 1, FADE_SECONDS);
        }
    }

    private isZoomedOnSun({ tracks, sun }: Playing): boolean {
        const rig = this.scenes.cameraRig;
        if (!(rig instanceof FollowCameraRig) || !rig.zoomed) return false;

        this.toSun.copy(tracks.sunObject.position).sub(rig.camera.position);
        const distance = this.toSun.length();

        // half the angle the sun covers on screen
        const sunAngle = Math.asin(Math.min(1, tracks.sunRadius / distance));
        const margin = sun ? AIM_RELEASE_MARGIN : AIM_MARGIN;

        rig.camera.getWorldDirection(this.forward);
        return this.forward.angleTo(this.toSun) < sunAngle + margin;
    }
}
