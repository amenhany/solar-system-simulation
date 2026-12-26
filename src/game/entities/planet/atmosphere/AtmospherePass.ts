import { CameraPass } from '@/engine/render/CameraPass';
import * as THREE from 'three';
import vertexShader from './vertex.glsl';
import fragmentShader from './fragment.glsl';
import { bakeOpticalDepth } from './bakeOpticalDepth';

type AtmosphereOpts = {
    atmosphereRadius: number;
    wavelengths: THREE.Vector3;
    scatteringStrength: number;
    densityFalloff: number;
    intensity: number;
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

                    uBakedOpticalDepth: {
                        value: bakeOpticalDepth(
                            options.atmosphereRadius / planetRadius,
                            options.densityFalloff,
                        ),
                    },

                    uDaytimeFade: { value: 10 }, // lower = persisting stars
                    uNumInScatteringPoints: { value: 10 },
                    uNumOpticalDepthPoints: { value: 10 },
                    uDensityFalloff: { value: options.densityFalloff },
                    uIntensity: { value: options.intensity },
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

    dispose(): void {
        this.uniforms.uBakedOpticalDepth.value.dispose();
        super.dispose();
    }
}
