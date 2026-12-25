import { CameraPass } from '@/engine/render/CameraPass';
import * as THREE from 'three';
import vertexShader from './vertex.glsl';
import fragmentShader from './fragment.glsl';

type AtmosphereOpts = {
    atmosphereRadius: number;
    wavelengths: THREE.Vector3;
    scatteringStrength: number;
};

function getScattering(wavelength: number, scatteringStrength: number) {
    return Math.pow(400 / wavelength, 4) * scatteringStrength;
}

export class AtmospherePass extends CameraPass {
    constructor(
        planetCenter: THREE.Vector3,
        planetRadius: number,
        sunPosition: THREE.Vector3,
        options: AtmosphereOpts,
    ) {
        super(
            new THREE.ShaderMaterial({
                uniforms: {
                    uMainTex: { value: null },

                    uPlanetCenter: { value: planetCenter },
                    uPlanetRadius: { value: planetRadius },
                    uAtmosphereRadius: { value: options.atmosphereRadius },
                    uSunPosition: { value: sunPosition },

                    uNumInScatteringPoints: { value: 10 },
                    uNumOpticalDepthPoints: { value: 10 },
                    uDensityFalloff: { value: 4.3 },
                    uIntensity: { value: 0.7 },
                    uScatteringCoefficients: {
                        value: new THREE.Vector3(
                            getScattering(
                                options.wavelengths.x,
                                options.scatteringStrength,
                            ),
                            getScattering(
                                options.wavelengths.y,
                                options.scatteringStrength,
                            ),
                            getScattering(
                                options.wavelengths.z,
                                options.scatteringStrength,
                            ),
                        ),
                    },
                },
                vertexShader,
                fragmentShader,
                depthTest: false,
            }),
            'uMainTex',
        );
    }
}
