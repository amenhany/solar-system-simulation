import { AudioManager } from '@/engine/audio/AudioManager';
import { Phase, type System } from '@/engine/loop/System';
import type { Entity } from '@/engine/world/Entity';
import type { EntityListener } from '@/engine/world/World';
import { inject, injectable } from 'inversify';
import { PlayerState } from './Player.state';

export class PlayerSounds {
    constructor(
        public readonly ascend: AudioBuffer,
        public readonly descend: AudioBuffer,
        public readonly sway: AudioBuffer,
    ) {}
}

type Player = {
    sounds: PlayerSounds;
    state: PlayerState;
    lastVertical: number;
    lastDashing: boolean;
};

@injectable()
export class PlayerSoundSystem implements System, EntityListener {
    phase = Phase.PreRender;
    private player: Player | null = null;

    constructor(@inject(AudioManager) private readonly audio: AudioManager) {}

    onSpawn(entity: Entity): void {
        const sounds = entity.get(PlayerSounds);
        const state = entity.get(PlayerState);
        if (!sounds || !state) return;

        const player = { sounds, state, lastVertical: 0, lastDashing: false };
        this.player = player;

        entity.onDestroy(() => {
            if (this.player === player) this.player = null;
        });
    }

    update(): void {
        const player = this.player;
        if (!player) return;

        const { sounds, state } = player;

        if (state.vertical !== player.lastVertical) {
            if (state.vertical > 0) this.audio.play(sounds.ascend);
            if (state.vertical < 0) this.audio.play(sounds.descend);
        }
        if (state.dashing && !player.lastDashing) this.audio.play(sounds.sway);

        player.lastVertical = state.vertical;
        player.lastDashing = state.dashing;
    }
}
