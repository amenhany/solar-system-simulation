import { Phase, type FrameContext, type System } from '@/engine/loop/System';
import type { Rigidbody } from '@/engine/physics/Rigidbody';
import { injectable } from 'inversify';
import { Universe } from './Universe';
import { Vector3 } from 'three';

@injectable()
export class CelestialSystem implements System {
    public readonly phase = Phase.Fixed;
    private readonly sources: Rigidbody[] = [];
    private readonly _bodies: Rigidbody[] = [];

    public get bodies(): readonly Rigidbody[] {
        return this._bodies;
    }

    addBody(body: Rigidbody): void {
        this._bodies.push(body);
    }

    addSource(source: Rigidbody): void {
        this.sources.push(source);
        this._bodies.push(source);
    }

    update(ctx: FrameContext): void {
        const { dt } = ctx;
        for (const b of this._bodies) {
            const a = accelerationAt(this.sources, b.position, b);
            b.velocity.addScaledVector(a, dt);
        }
        for (const b of this._bodies) b.position.addScaledVector(b.velocity, dt);
    }
}

function accelerationAt(
    bodies: readonly Rigidbody[],
    point: Vector3,
    ignore?: Rigidbody,
): Vector3 {
    let ax = 0,
        ay = 0,
        az = 0;

    for (const b of bodies) {
        if (b === ignore) continue;

        const dx = b.position.x - point.x;
        const dy = b.position.y - point.y;
        const dz = b.position.z - point.z;

        const sq = dx * dx + dy * dy + dz * dz;
        const inv = 1 / (sq * Math.sqrt(sq));
        const f = Universe.G * b.mass * inv;

        ax += dx * f;
        ay += dy * f;
        az += dz * f;
    }

    return new Vector3(ax, ay, az);
}
