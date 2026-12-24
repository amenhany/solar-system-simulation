import * as THREE from 'three';

const MAX_GAP = 0.06;

export function createSphere(radius: number): THREE.SphereGeometry {
    const ideal = Math.PI * Math.sqrt(radius / (2 * MAX_GAP));
    const segments = THREE.MathUtils.clamp(Math.ceil(ideal), 32, 128);
    return new THREE.SphereGeometry(radius, segments, Math.ceil(segments / 2));
}
