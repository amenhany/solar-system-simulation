import type {
    AnimationGraph,
    AnimationClipEdge,
} from '@/engine/animation/AnimationGraph';
import type { PlayerState } from './Player.state';

type ClipNames =
    | 'idle'
    | 'start'
    | 'loop'
    | 'up'
    | 'down'
    | 'dash_start'
    | 'dash_loop'
    | 'dash_end';

const verticalEdges: AnimationClipEdge<ClipNames, PlayerState>[] = [
    { to: 'up', when: (state) => state.vertical > 0.5, fade: 0.2 },
    { to: 'down', when: (state) => state.vertical < -0.5, fade: 0.25 },
];

export const playerAnimations: AnimationGraph<ClipNames, PlayerState> = {
    initial: 'idle',
    states: {
        idle: {
            loop: true,
            next: [
                ...verticalEdges,
                { to: 'dash_start', when: (state) => state.dashing, fade: 0.15 },
                { to: 'start', when: (state) => state.flying, fade: 0.15 },
            ],
        },

        start: {
            loop: false,
            next: [
                ...verticalEdges,
                { to: 'dash_start', when: (state) => state.dashing, fade: 0.15 },
                {
                    to: 'loop',
                    when: (state, finished) => state.flying && finished,
                    fade: 0,
                },
                { to: 'idle', when: (state) => !state.flying, fade: 0.3 },
            ],
        },

        loop: {
            loop: true,
            next: [
                ...verticalEdges,
                { to: 'dash_start', when: (state) => state.dashing, fade: 0.15 },
                { to: 'idle', when: (state) => !state.flying, fade: 0.3 },
            ],
        },

        up: {
            loop: true,
            next: [
                { to: 'down', when: (state) => state.vertical < -0.5, fade: 0.3 },
                {
                    to: 'dash_start',
                    when: (state) => state.dashing && state.vertical < 0.5,
                    fade: 0.15,
                },
                {
                    to: 'start',
                    when: (state) => state.flying && state.vertical < 0.5,
                    fade: 0.15,
                },
                {
                    to: 'idle',
                    when: (state) => !state.flying && state.vertical < 0.5,
                    fade: 0.15,
                },
            ],
        },

        down: {
            loop: true,
            next: [
                { to: 'up', when: (state) => state.vertical > 0.5, fade: 0.3 },
                {
                    to: 'dash_start',
                    when: (state) => state.dashing && state.vertical > -0.5,
                    fade: 0.15,
                },
                {
                    to: 'start',
                    when: (state) => state.flying && state.vertical > -0.5,
                    fade: 0.15,
                },
                {
                    to: 'idle',
                    when: (state) => !state.flying && state.vertical > -0.5,
                    fade: 0.15,
                },
            ],
        },

        dash_start: {
            loop: false,
            speed: 1.5,
            next: [
                ...verticalEdges,
                {
                    to: 'dash_loop',
                    when: (state, finished) => state.dashing && finished,
                    fade: 0,
                },
                {
                    to: 'loop',
                    when: (state) => !state.dashing && state.flying,
                    fade: 0.2,
                },
                { to: 'idle', when: (state) => !state.flying, fade: 0.3 },
            ],
        },

        dash_loop: {
            loop: true,
            next: [
                ...verticalEdges,
                { to: 'dash_end', when: (state) => !state.dashing, fade: 0 },
            ],
        },

        dash_end: {
            loop: false,
            speed: 1.5,
            next: [
                ...verticalEdges,
                {
                    to: 'loop',
                    when: (state, finished) => state.flying && finished,
                    fade: 0.15,
                },
                {
                    to: 'idle',
                    when: (state, finished) => !state.flying && finished,
                    fade: 0.3,
                },
            ],
        },
    },
};
