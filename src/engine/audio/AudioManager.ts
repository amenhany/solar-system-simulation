import { injectable } from 'inversify';
import * as THREE from 'three';

export type AudioBus = 'music' | 'sfx';

export interface PlayOptions {
    loop?: boolean;
    volume?: number;
    bus?: AudioBus;
}

@injectable()
export class AudioManager {
    private readonly listener = new THREE.AudioListener();
    private readonly buses: Record<AudioBus, GainNode> = {
        music: this.createBus(0.1),
        sfx: this.createBus(),
    };

    // browsers keep audio suspended until the user interacts with the page
    attach(target: EventTarget = window): () => void {
        const detach = () => {
            target.removeEventListener('mousedown', resume);
            target.removeEventListener('keydown', resume);
        };

        // only detach once it is running, as some keys (Esc) do not count as interaction
        const resume = () => {
            this.listener.context.resume().then(detach);
        };

        target.addEventListener('mousedown', resume);
        target.addEventListener('keydown', resume);

        return detach;
    }

    play(
        buffer: AudioBuffer,
        { loop = false, volume = 1, bus = 'sfx' }: PlayOptions = {},
    ): THREE.Audio {
        const sound = new THREE.Audio(this.listener);
        sound.setBuffer(buffer);
        sound.setLoop(loop);

        // three connects new sounds straight to the master, so route it through a bus
        sound.gain.disconnect();
        sound.gain.connect(this.buses[bus]);
        // set directly, as setVolume would glide down from full volume
        sound.gain.gain.value = volume;

        sound.play();
        return sound;
    }

    // smoothly moves a sound to the volume, getting there in roughly the given seconds
    fade(sound: THREE.Audio, volume: number, seconds: number): void {
        const gain = sound.gain.gain;
        const now = this.listener.context.currentTime;

        gain.cancelScheduledValues(now);
        gain.setValueAtTime(gain.value, now);
        gain.setTargetAtTime(volume, now, seconds / 5);
    }

    private createBus(volume = 1): GainNode {
        const bus = this.listener.context.createGain();
        bus.gain.value = volume;
        bus.connect(this.listener.getInput());
        return bus;
    }
}
