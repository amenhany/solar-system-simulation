export enum Phase {
    Input,
    Fixed,
    PreRender,
}
export interface FrameContext {
    dt: number;
    alpha: number;
}
export interface System {
    readonly phase: Phase;
    update(ctx: FrameContext): void;
}
