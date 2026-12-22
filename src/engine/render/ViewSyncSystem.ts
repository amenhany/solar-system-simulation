import { injectable } from 'inversify';
import * as THREE from 'three';
import { Phase, type FrameContext, type System } from '../loop/System';
import type { Entity } from '../world/Entity';
import { Rigidbody } from '../physics/Rigidbody';

interface View {
    position: THREE.Vector3;
    orientation: THREE.Quaternion;
}

@injectable()
export class ViewSyncSystem implements System {
    readonly phase = Phase.PreRender;
    private views = new Set<{ target: View; object: THREE.Object3D; prev: View }>();

    attach(entity: Entity) {
        const target = entity.get(Rigidbody);
        if (!target)
            throw new Error(`Entity "${entity.name}" does not have a Rigidbody.`);

        const object = entity.get(THREE.Object3D);
        if (!object) throw new Error(`Entity "${entity.name}" does not have a Mesh.`);

        const view = {
            target,
            object,
            prev: {
                position: target.position.clone(),
                orientation: target.orientation.clone(),
            },
        };

        this.views.add(view);
        entity.onDestroy(() => this.views.delete(view));
    }

    update({ alpha }: FrameContext) {
        for (const v of this.views) {
            v.object.position.lerpVectors(v.prev.position, v.target.position, alpha);
            v.object.quaternion.slerpQuaternions(
                v.prev.orientation,
                v.target.orientation,
                alpha,
            );

            v.prev.position.copy(v.target.position);
            v.prev.orientation.copy(v.target.orientation);
        }
    }
}
