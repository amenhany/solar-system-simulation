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
    private audioLoader = new THREE.AudioLoader();
    private modelCache = new Map<string, Promise<GLTF>>();
    private textureCache = new Map<string, Promise<THREE.Texture>>();
    private audioCache = new Map<string, Promise<AudioBuffer>>();

    private loadCached<T>(
        cache: Map<string, Promise<T>>,
        key: string,
        load: () => Promise<T>,
    ): Promise<T> {
        const existing = cache.get(key);
        if (existing) return existing;

        const promise = load();
        cache.set(key, promise);
        promise.catch(() => cache.delete(key));

        return promise;
    }

    loadAudio(url: string): Promise<AudioBuffer> {
        return this.loadCached(this.audioCache, url, () =>
            this.audioLoader.loadAsync(url),
        );
    }

    loadTexture(url: string): Promise<THREE.Texture> {
        return this.loadCached(this.textureCache, url, () =>
            this.textureLoader.loadAsync(url).then((t) => {
                t.userData.shared = true;
                return t;
            }),
        );
    }

    loadCubeTexture(url: string[]) {
        const key = url.join('|');
        return this.loadCached(this.textureCache, key, () =>
            this.cubeTextureLoader.loadAsync(url).then((t) => {
                t.userData.shared = true;
                return t;
            }),
        );
    }

    loadModel(url: string): Promise<GLTF> {
        return this.loadCached(this.modelCache, url, () =>
            this.modelLoader.loadAsync(url).then((m) => {
                traverseResources(m.scene, (r) => {
                    r.userData.shared = true;
                });
                return m;
            }),
        );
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

        this.audioCache.clear();
    }
}
