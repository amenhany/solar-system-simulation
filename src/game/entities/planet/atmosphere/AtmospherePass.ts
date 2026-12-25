import { CameraPass } from '@/engine/render/CameraPass';
import * as THREE from 'three';
import vertexShader from './vertex.glsl';
import fragmentShader from './fragment.glsl';

export class AtmospherePass extends CameraPass {
    constructor(
        planetCenter: THREE.Vector3,
        planetRadius: number,
        atmosphereRadius: number,
        sunPosition: THREE.Vector3,
    ) {
        super(
            new THREE.ShaderMaterial({
                uniforms: {
                    uMainTex: { value: null },

                    uPlanetCenter: { value: planetCenter },
                    uPlanetRadius: { value: planetRadius },
                    uAtmosphereRadius: { value: atmosphereRadius },
                    uSunPosition: { value: sunPosition },

                    uNumInScatteringPoints: { value: 10 },
                    uNumOpticalDepthPoints: { value: 10 },
                    uDensityFalloff: { value: 4.3 },
                },
                vertexShader,
                fragmentShader,
                depthTest: false,
            }),
            'uMainTex',
        );
    }
}
