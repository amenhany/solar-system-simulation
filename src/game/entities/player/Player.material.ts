import * as THREE from 'three';

// brightness (0 to 255) from facing away from the light to facing it
const LIGHT_STEPS = [80, 255];
// const LIGHT_STEPS = [80, 80, 160, 255]; // 3-steps

export function createToonGradient(): THREE.DataTexture {
    const gradient = new THREE.DataTexture(
        new Uint8Array(LIGHT_STEPS),
        LIGHT_STEPS.length,
        1,
        THREE.RedFormat,
    );
    // smooth filtering would blur the steps back into a gradient
    gradient.minFilter = THREE.NearestFilter;
    gradient.magFilter = THREE.NearestFilter;
    gradient.needsUpdate = true;
    return gradient;
}

export function createToonMaterial(
    source: THREE.MeshStandardMaterial,
    gradientMap: THREE.Texture,
): THREE.MeshToonMaterial {
    return new THREE.MeshToonMaterial({
        name: source.name,
        color: source.color,
        map: source.map,
        side: source.side,
        gradientMap,
    });
}
