import { Phase, type FrameContext, type System } from '@/engine/loop/System';
import type { Entity } from '@/engine/world/Entity';
import type { EntityListener } from '@/engine/world/World';
import { injectable } from 'inversify';
import type { Object3D } from 'three';

export class EarthEffects {
    constructor(
        public readonly clouds: Object3D,
        public cloudSpeed: number,
        public readonly time: { value: number },
    ) {}
}

@injectable()
export class EarthEffectsSystem implements System, EntityListener {
    phase = Phase.PreRender;
    private effects: EarthEffects | null = null;

    onSpawn(entity: Entity) {
        const effects = entity.get(EarthEffects);
        if (!effects) return;

        this.effects = effects;
        entity.onDestroy(() => (this.effects = null));
    }

    update({ dt }: FrameContext): void {
        if (!this.effects) return;
        this.effects.clouds.rotation.y += this.effects.cloudSpeed * dt;
        this.effects.time.value += dt;
    }
}
