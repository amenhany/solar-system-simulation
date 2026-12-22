import { injectable } from 'inversify';
import * as THREE from 'three';
import { Phase, type FrameContext, type System } from '../loop/System';

interface View {
    position: THREE.Vector3;
    orientation?: THREE.Quaternion;
}

@injectable()
export class ViewSyncSystem implements System {
    readonly phase = Phase.PreRender;
    private views: { target: View; object: THREE.Object3D; prev: View }[] = [];

    attach(target: View, object: THREE.Object3D) {
        this.views.push({
            target,
            object,
            prev: {
                position: target.position.clone(),
                orientation: target.orientation?.clone(),
            },
        });
    }

    update({ alpha }: FrameContext) {
        for (const v of this.views) {
            v.object.position.lerpVectors(v.prev.position, v.target.position, alpha);
            v.prev.position.copy(v.target.position);

            if (v.target.orientation && v.prev.orientation) {
                v.object.quaternion.slerpQuaternions(
                    v.prev.orientation,
                    v.target.orientation,
                    alpha,
                );
                v.prev.orientation.copy(v.target.orientation);
            }
        }
    }
}
