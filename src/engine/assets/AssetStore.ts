import { injectable } from 'inversify';
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import * as THREE from 'three';
import { disposeObject, traverseResources } from '../render/disposeObject';

@injectable()
export class AssetStore {
    private modelLoader = new GLTFLoader();
    private textureLoader = new THREE.TextureLoader();
    private cubeTextureLoader = new THREE.CubeTextureLoader();
    private modelCache = new Map<string, Promise<GLTF>>();
    private textureCache = new Map<string, Promise<THREE.Texture>>();

    loadTexture(url: string) {
        const cached = this.textureCache.get(url);
        if (cached) return cached;

        const texture = this.textureLoader.loadAsync(url).then((t) => {
            t.userData.shared = true;
            return t;
        });

        this.textureCache.set(url, texture);
        texture.catch(() => this.textureCache.delete(url));

        return texture;
    }

    loadCubeTexture(url: string[]) {
        const key = url.join('|');
        const cached = this.textureCache.get(key);
        if (cached) return cached;

        const texture = this.cubeTextureLoader.loadAsync(url).then((t) => {
            t.userData.shared = true;
            return t;
        });

        this.textureCache.set(key, texture);
        texture.catch(() => this.textureCache.delete(key));

        return texture;
    }

    loadModel(url: string): Promise<GLTF> {
        const cached = this.modelCache.get(url);
        if (cached) return cached;

        const model = this.modelLoader.loadAsync(url).then((resolved) => {
            traverseResources(resolved.scene, (r) => {
                r.userData.shared = true;
            });

            return resolved;
        });

        this.modelCache.set(url, model);
        model.catch(() => this.modelCache.delete(url));

        return model;
    }

    // clones the model skeleton without duplicating geometry/materials
    instantiate(model: GLTF): THREE.Object3D {
        return clone(model.scene);
    }

    dispose() {
        for (const model of this.modelCache.values()) {
            model.then((m) => disposeObject(m.scene, { includeShared: true }));
        }
        this.modelCache.clear();

        for (const texture of this.textureCache.values()) {
            texture.then((t) => t.dispose());
        }
        this.textureCache.clear();
    }
}
