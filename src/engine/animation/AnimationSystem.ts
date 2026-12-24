import { Phase, type FrameContext, type System } from '../loop/System';
import { injectable } from 'inversify';
import type { EntityListener } from '../world/World';
import type { Entity } from '../world/Entity';
import { Animator } from './Animator';

interface IAnimator {
    update({ dt }: { dt: number }): void;
}

@injectable()
export class AnimationSystem implements System, EntityListener {
    phase = Phase.PreRender;
    private animators = new Set<IAnimator>();

    onSpawn(entity: Entity) {
        const animator = entity.get(Animator);
        if (!animator) return;

        this.animators.add(animator);
        entity.onDestroy(() => this.animators.delete(animator));
    }

    update(ctx: FrameContext): void {
        for (const animator of this.animators) {
            animator.update(ctx);
        }
    }
}
