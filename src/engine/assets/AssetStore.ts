import { injectable } from 'inversify';
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import * as THREE from 'three';
import { disposeObject, traverseResources } from '../render/disposeObject';

@injectable()
export class AssetStore {
    private loader = new GLTFLoader();
    private cache = new Map<string, Promise<GLTF>>();

    loadModel(url: string): Promise<GLTF> {
        const cached = this.cache.get(url);
        if (cached) return cached;

        const model = this.loader.loadAsync(url).then((resolved) => {
            traverseResources(resolved.scene, (r) => {
                r.userData.shared = true;
            });

            return resolved;
        });

        this.cache.set(url, model);
        model.catch(() => this.cache.delete(url));

        return model;
    }

    // clones the model skeleton without duplicating geometry/materials
    instantiate(model: GLTF): THREE.Object3D {
        return clone(model.scene);
    }

    dispose() {
        for (const model of this.cache.values()) {
            model.then((m) => disposeObject(m.scene, { includeShared: true }));
        }
        this.cache.clear();
    }
}
