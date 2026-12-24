import type { AnimationGraph } from '@/engine/animation/AnimationGraph';

export class PlayerState {
    public flying = false;
}

type ClipNames = 'idle' | 'start' | 'loop';

export const playerAnimations: AnimationGraph<ClipNames, PlayerState> = {
    initial: 'idle',
    states: {
        idle: {
            loop: true,
            next: [
                {
                    to: 'start',
                    when: (context) => context.flying,
                    fade: 0.15,
                },
            ],
        },

        start: {
            loop: false,
            next: [
                {
                    to: 'loop',
                    when: (context, finished) => context.flying && finished,
                    fade: 0,
                },
                {
                    to: 'idle',
                    when: (context) => !context.flying,
                    fade: 0.3,
                },
            ],
        },

        loop: {
            loop: true,
            next: [
                {
                    to: 'idle',
                    when: (context) => !context.flying,
                    fade: 0.3,
                },
            ],
        },
    },
};
