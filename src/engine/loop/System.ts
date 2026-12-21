export enum Phase {
    Input,
    Fixed,
    Camera,
    Render,
}
export interface FrameContext {
    dt: number;
    alpha: number;
}
export interface System {
    readonly phase: Phase;
    update(ctx: FrameContext): void;
}
