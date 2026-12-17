import 'reflect-metadata';
import './styles/main.css';
import { createAppContainer } from './core/Container';
import type { SceneManager } from './scenes/SceneManager';
import { TYPES } from './core/Symbols';
import type { SolarSystemScene } from './scenes/SolarSystem.scene';
import { OrbitCameraRig } from './rendering/CameraRig';

function main() {
    const appRoot = document.getElementById('app')!;
    const container = createAppContainer(appRoot);

    const sceneManager = container.get<SceneManager>(TYPES.SceneManager);
    const gameplayScene = container.get<SolarSystemScene>(TYPES.SolarSystemScene);
    const cameraRig = container.get<OrbitCameraRig>(TYPES.OrbitCameraRig);

    cameraRig.camera.position.setZ(6);

    // must not be unbound like passing (sceneManager.start)
    sceneManager.setCameraRig(cameraRig);
    sceneManager.setScene(gameplayScene).then(() => sceneManager.start());
}

main();
