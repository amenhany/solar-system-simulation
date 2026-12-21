import 'reflect-metadata';
import './styles/main.css';
import { createAppContainer } from '@engine/di/Container';
import type { SceneManager } from '@engine/scene/SceneManager';
import { TYPES } from '@engine/di/Symbols';
import type { SolarSystemScene } from '@game/scenes/SolarSystem.scene';
import { OrbitCameraRig } from '@engine/render/CameraRig';
import type { GameLoop } from './engine/loop/GameLoop';

function main() {
    const appRoot = document.getElementById('app')!;
    const container = createAppContainer(appRoot);

    const sceneManager = container.get<SceneManager>(TYPES.SceneManager);
    const gameLoop = container.get<GameLoop>(TYPES.GameLoop);
    const gameplayScene = container.get<SolarSystemScene>(TYPES.SolarSystemScene);
    const cameraRig = container.get<OrbitCameraRig>(TYPES.OrbitCameraRig);

    cameraRig.camera.position.setZ(6);

    // must not be unbound like passing (sceneManager.start)
    sceneManager.setCameraRig(cameraRig);
    sceneManager.setScene(gameplayScene).then(() => gameLoop.start());
}

main();
