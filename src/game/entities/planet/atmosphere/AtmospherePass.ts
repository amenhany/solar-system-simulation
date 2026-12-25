import { CameraPass } from '@/engine/render/CameraPass';
import * as THREE from 'three';
import vertexShader from './vertex.glsl';
import fragmentShader from './fragment.glsl';

export class AtmospherePass extends CameraPass {
    constructor(planetCenter: THREE.Vector3, atmosphereRadius: number) {
        super(
            new THREE.ShaderMaterial({
                uniforms: {
                    uMainTex: { value: null },
                    uPlanetCenter: { value: planetCenter },
                    uAtmosphereRadius: { value: atmosphereRadius },
                },
                vertexShader,
                fragmentShader,
                depthTest: false,
            }),
            'uMainTex',
        );
    }
}
