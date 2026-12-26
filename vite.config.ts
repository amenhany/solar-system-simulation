import { defineConfig } from 'vite';
import glsl from 'vite-plugin-glsl';

export default defineConfig({
    base: '/solar-system-simulation/',
    plugins: [glsl()],
    assetsInclude: ['**/*.glb', '**/*.gltf', '**/*.hdr'],
    resolve: {
        tsconfigPaths: true,
    },
});
