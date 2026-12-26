import * as THREE from 'three';
import { pickTransition, type AnimationGraph } from './AnimationGraph';

export class Animator<ClipName extends string, State> {
    private current: ClipName;
    private mixer: THREE.AnimationMixer;
    private actions = new Map<ClipName, THREE.AnimationAction>();

    constructor(
        private readonly graph: AnimationGraph<ClipName, State>,
        private readonly state: State,
        obj: THREE.Object3D,
        clips: THREE.AnimationClip[],
    ) {
        this.current = graph.initial;
        this.mixer = new THREE.AnimationMixer(obj);

        for (const name in graph.states) {
            const clipName = graph.states[name].clip ?? (name as ClipName);
            const clip = THREE.AnimationClip.findByName(clips, clipName);
            if (!clip) throw new Error(`Could not find animation clip "${clipName}"`);

            let action;
            // for shared clips
            if (this.mixer.existingAction(clip))
                action = this.mixer.clipAction(clip.clone());
            else action = this.mixer.clipAction(clip);

            if (!graph.states[name].loop) {
                action.setLoop(THREE.LoopOnce, 1);
                action.clampWhenFinished = true;
            }

            if (graph.states[name].speed) action.timeScale = graph.states[name].speed;

            this.actions.set(name, action);
        }

        this.actions.get(graph.initial)!.play();
    }

    public update({ dt }: { dt: number }) {
        const action = this.actions.get(this.current)!;
        const finished = action.paused;

        const edge = pickTransition(this.graph, this.current, this.state, finished);
        if (edge) {
            // action.stop();
            this.current = edge.to;
            const newAction = this.actions.get(edge.to)!;

            newAction.reset();
            newAction.crossFadeFrom(action, edge.fade);
            newAction.play();
        }

        this.mixer.update(dt);
    }
}
