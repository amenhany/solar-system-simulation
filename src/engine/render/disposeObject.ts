import * as THREE from 'three';

export function disposeObject(obj: THREE.Object3D) {
    obj.traverse((node) => {
        // LineSegments is covered by Line, all Sprites share one geometry.
        if (
            node instanceof THREE.Mesh ||
            node instanceof THREE.Line ||
            node instanceof THREE.Points
        ) {
            disposeUnlessShared(node.geometry);
            const materials: THREE.Material[] = Array.isArray(node.material)
                ? node.material
                : [node.material];
            for (const material of materials) {
                disposeUnlessShared(material);
            }
        }

        node.dispose();
    });
}

// mark shared resources as shared in userData
function disposeUnlessShared(resource: THREE.BufferGeometry | THREE.Material) {
    if (!resource.userData.shared) resource.dispose();
}
