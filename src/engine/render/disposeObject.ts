import * as THREE from 'three';

type DisposeOpts = { includeShared: boolean };
const defaultOpts = { includeShared: false };

export function disposeObject(obj: THREE.Object3D, options: DisposeOpts = defaultOpts) {
    traverseResources(obj, (r) => disposeUnlessShared(r, options));
    obj.traverse((node) => {
        if (node instanceof THREE.SkinnedMesh) {
            node.skeleton.dispose();
        }
        node.dispose();
    });
}

export function traverseResources(
    obj: THREE.Object3D,
    cb: (resource: THREE.BufferGeometry | THREE.Material | THREE.Texture) => void,
) {
    obj.traverse((node) => {
        // LineSegments is covered by Line, all Sprites share one geometry.
        if (
            node instanceof THREE.Mesh ||
            node instanceof THREE.Line ||
            node instanceof THREE.Points
        ) {
            cb(node.geometry);
            const materials: THREE.Material[] = Array.isArray(node.material)
                ? node.material
                : [node.material];
            for (const material of materials) {
                for (const value of Object.values(material)) {
                    if (value instanceof THREE.Texture) cb(value);
                }
                cb(material);
            }
        }
    });
}

// mark shared resources as shared in userData
function disposeUnlessShared(
    resource: THREE.BufferGeometry | THREE.Material | THREE.Texture,
    options: DisposeOpts,
) {
    if (options.includeShared || !resource.userData.shared) resource.dispose();
}
