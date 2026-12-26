import { Phase, type FrameContext, type System } from '@/engine/loop/System';
import { Rigidbody } from '@/engine/physics/Rigidbody';
import type { Entity } from '@/engine/world/Entity';
import type { EntityListener } from '@/engine/world/World';
import { CelestialBody } from '@/game/physics/CelestialBody';
import { injectable } from 'inversify';
import { MathUtils, Quaternion, Vector3 } from 'three';

const EASE_SPEED = 2;

export class Surroundings {
    public planet: CelestialBody | null = null;
    public strength = 0;
    public readonly up = new Vector3(0, 1, 0);
    public readonly turn = new Quaternion();
}

type Player = {
    body: Rigidbody;
    surroundings: Surroundings;
};

@injectable()
export class SurroundingsSystem implements System, EntityListener {
    phase = Phase.Fixed;
    private player: Player | null = null;
    private readonly planets = new Set<CelestialBody>();

    onSpawn(entity: Entity): void {
        const body = entity.get(Rigidbody);
        if (!body) return;

        if (body instanceof CelestialBody) {
            if (body.flightHeight === 0) return;
            this.planets.add(body);
            entity.onDestroy(() => this.planets.delete(body));
            return;
        }

        const surroundings = entity.get(Surroundings);
        if (!surroundings) return;

        const player = { body, surroundings };
        this.player = player;
        entity.onDestroy(() => {
            if (this.player === player) this.player = null;
        });
    }

    update({ dt }: FrameContext): void {
        if (!this.player) return;
        const { body, surroundings } = this.player;

        const planet = this.findPlanet(body.position);
        surroundings.turn.identity();
        if (planet) {
            const up = body.position.clone().sub(planet.position).normalize();

            if (planet === surroundings.planet) {
                const spin = new Quaternion().setFromAxisAngle(
                    planet.spinAxis,
                    planet.spinSpeed * dt,
                );
                const oldUp = surroundings.up.clone().applyQuaternion(spin);
                surroundings.turn.setFromUnitVectors(oldUp, up).multiply(spin);
            }
            surroundings.up.copy(up);
        }

        surroundings.planet = planet;
        surroundings.strength = MathUtils.damp(
            surroundings.strength,
            planet ? 1 : 0,
            EASE_SPEED,
            dt,
        );
    }

    private findPlanet(position: Vector3): CelestialBody | null {
        let nearest: CelestialBody | null = null;
        let nearestHeight = Infinity;

        for (const planet of this.planets) {
            const height = position.distanceTo(planet.position) - planet.radius;
            if (height < planet.flightHeight && height < nearestHeight) {
                nearest = planet;
                nearestHeight = height;
            }
        }
        return nearest;
    }
}
