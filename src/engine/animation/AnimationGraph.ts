export type AnimationClipEdge<ClipName, ObjectState> = {
    to: ClipName;
    when(state: ObjectState, finished: boolean): boolean;
    fade: number;
};

type Node<ClipName, ObjectState> = {
    clip?: ClipName; // for shared clips
    speed?: number;
    loop: boolean;
    next: AnimationClipEdge<ClipName, ObjectState>[];
};

export type AnimationGraph<ClipName extends string, ObjectState> = {
    initial: ClipName;
    states: Record<ClipName, Node<ClipName, ObjectState>>;
};

export function pickTransition<ClipName extends string, ObjectState>(
    graph: AnimationGraph<ClipName, ObjectState>,
    current: ClipName,
    context: ObjectState,
    finished: boolean,
): AnimationClipEdge<ClipName, ObjectState> | null {
    const edges = graph.states[current].next;
    for (const edge of edges) {
        if (edge.when(context, finished)) return edge;
    }
    return null;
}
