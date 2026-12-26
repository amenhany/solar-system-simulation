import { Phase, type FrameContext, type System } from '@/engine/loop/System';
import { Rigidbody } from '@/engine/physics/Rigidbody';
import { injectable } from 'inversify';
import { Universe } from './Universe';
import { Quaternion, Vector3 } from 'three';
import type { Entity } from '@engine/world/Entity';
import type { EntityListener } from '@/engine/world/World';
import { CelestialBody } from './CelestialBody';

@injectable()
export class CelestialSystem implements System, EntityListener {
    public readonly phase = Phase.Fixed;
    private readonly sources = new Set<CelestialBody>();
    private readonly _bodies = new Set<Rigidbody>();

    private accOut = new Vector3();
    private spin = new Quaternion();
    private UP = new Vector3(0, 1, 0);

    addBody(entity: Entity, body: Rigidbody): void {
        this._bodies.add(body);
        entity.onDestroy(() => this._bodies.delete(body));
    }

    addSource(entity: Entity, body: CelestialBody): void {
        this._bodies.add(body);
        this.sources.add(body);

        entity.onDestroy(() => {
            this._bodies.delete(body);
            this.sources.delete(body);
        });
    }

    onSpawn(entity: Entity): void {
        const body = entity.get(Rigidbody);
        if (!body) return;
        if (body instanceof CelestialBody) this.addSource(entity, body);
        else this.addBody(entity, body);
    }

    update(ctx: FrameContext): void {
        const { dt } = ctx;
        for (const b of this._bodies) {
            accelerationAt(this.sources, b.position, this.accOut, b);
            b.velocity.addScaledVector(this.accOut, dt);
        }
        for (const b of this._bodies) b.position.addScaledVector(b.velocity, dt);

        for (const b of this.sources) {
            this.spin.setFromAxisAngle(this.UP, b.spinSpeed * dt);
            b.orientation.multiply(this.spin).normalize();
        }
    }
}

function accelerationAt(
    bodies: ReadonlySet<CelestialBody>,
    point: Vector3,
    out: Vector3,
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

        const noPullRadius = b.radius + b.flightHeight;
        if (noPullRadius * noPullRadius > sq) continue;

        const inv = 1 / (sq * Math.sqrt(sq));
        const f = Universe.G * b.mass * inv;

        ax += dx * f;
        ay += dy * f;
        az += dz * f;
    }

    return out.set(ax, ay, az);
}
