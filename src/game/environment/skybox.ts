import type { AssetStore } from '@/engine/assets/AssetStore';
import nx from '@game/assets/textures/skybox/nx.jpg?url';
import ny from '@game/assets/textures/skybox/ny.jpg?url';
import nz from '@game/assets/textures/skybox/nz.jpg?url';
import px from '@game/assets/textures/skybox/px.jpg?url';
import py from '@game/assets/textures/skybox/py.jpg?url';
import pz from '@game/assets/textures/skybox/pz.jpg?url';

export function loadSkybox(assets: AssetStore) {
    return assets.loadCubeTexture([px, nx, py, ny, pz, nz]);
}
