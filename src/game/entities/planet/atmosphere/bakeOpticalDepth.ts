import * as THREE from 'three';

const SIZE = 256;
const POINTS = 100;

export function bakeOpticalDepth(atmosphereRadius: number, densityFalloff: number) {
    const densityAt = (x: number, y: number) => {
        const height01 = (Math.hypot(x, y) - 1) / (atmosphereRadius - 1);
        return Math.exp(-height01 * densityFalloff) * (1 - height01);
    };

    const data = new Float32Array(SIZE * SIZE);

    for (let row = 0; row < SIZE; row++) {
        const startY = 1 + ((row + 0.5) / SIZE) * (atmosphereRadius - 1);

        for (let column = 0; column < SIZE; column++) {
            const dirY = 1 - 2 * ((column + 0.5) / SIZE);
            const dirX = Math.sqrt(1 - dirY * dirY);

            const rayLength =
                -startY * dirY + Math.sqrt(atmosphereRadius ** 2 - (startY * dirX) ** 2);
            const stepSize = rayLength / (POINTS - 1);

            let opticalDepth = 0;
            for (let i = 0; i < POINTS; i++) {
                const distance = i * stepSize;
                opticalDepth +=
                    densityAt(dirX * distance, startY + dirY * distance) * stepSize;
            }
            data[row * SIZE + column] = opticalDepth;
        }
    }

    const texture = new THREE.DataTexture(
        data,
        SIZE,
        SIZE,
        THREE.RedFormat,
        THREE.FloatType,
    );
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.needsUpdate = true;
    return texture;
}
