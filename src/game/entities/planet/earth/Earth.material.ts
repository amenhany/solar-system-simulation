import { extendMaterial } from '@engine/render/extendMaterial';
import earthShader from './Earth.shader.glsl';
import * as THREE from 'three';

type EarthMaterialOpts = {
    day: THREE.Texture;
    night: THREE.Texture;
    specular: THREE.Texture;
    normal: THREE.Texture;
    sunPosition: THREE.Vector3;
};

export function createEarthMaterial({
    day,
    night,
    specular,
    normal,
    sunPosition,
}: EarthMaterialOpts) {
    day.colorSpace = THREE.SRGBColorSpace;
    day.anisotropy = 8;
    night.colorSpace = THREE.SRGBColorSpace;
    night.anisotropy = 8;
    specular.anisotropy = 8;
    normal.anisotropy = 8;

    const material = new THREE.MeshStandardMaterial({
        map: day,
        normalMap: normal,
        emissive: 0xffffff,
        emissiveMap: night,
        emissiveIntensity: 0.6,
        normalScale: new THREE.Vector2(10, 10),
        roughnessMap: specular,
    });

    const uniforms = {
        uMinRoughness: { value: 0.15 },

        uShallowColor: { value: new THREE.Color(0x1b6a7a) }, // convert number to rgb vec3, also converts colorspace
        uShallowStrength: { value: 0.6 },
        uShallowBlur: { value: 4 },

        uSunPosition: { value: sunPosition },
    };

    extendMaterial(material, {
        key: 'earth-key',
        uniforms,
        declarations: earthShader,
        after: {
            // LOD blurs the texture giving smooth transition from land to water
            roughnessmap_fragment: /* glsl */ `
                float nearbyWater = textureLod(roughnessMap, vRoughnessMapUv, uShallowBlur).g;
                diffuseColor.rgb = shallowWater(diffuseColor.rgb, roughnessFactor, nearbyWater);
                roughnessFactor = oceanRoughness(roughnessFactor);
            `,
            emissivemap_fragment: /* glsl */ `totalEmissiveRadiance *= nightAmount(nonPerturbedNormal, vViewPosition);`,
        },
    });

    return { material, uniforms };
}
