import type * as THREE from 'three';

type MaterialOpts = {
    key: string;
    uniforms: Record<string, THREE.IUniform>;
    declarations: string;
    after: Record<string, string>;
};

export function extendMaterial<T extends THREE.Material>(
    material: T,
    options: MaterialOpts,
): T {
    // used to cache shader so it doesn't recompile
    material.customProgramCacheKey = () => options.key;
    material.onBeforeCompile = (shader) => {
        for (const [k, v] of Object.entries(options.uniforms)) {
            shader.uniforms[k] = v;
        }

        // insert before main()
        shader.fragmentShader = insertAfter(
            shader.fragmentShader,
            'common',
            options.declarations,
        );
        // insert inside main()
        for (const include in options.after) {
            shader.fragmentShader = insertAfter(
                shader.fragmentShader,
                include,
                options.after[include],
            );
        }
    };

    return material;
}

// love this high level language
function insertAfter(source: string, include: string, code: string): string {
    const searchString = `#include <${include}>`;
    if (!source.includes(searchString))
        throw new Error(`${include} include not found in shader.`);
    return source.replace(searchString, `${searchString}\n${code}`);
}
