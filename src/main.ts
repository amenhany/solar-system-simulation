import 'reflect-metadata';
import './styles/main.css';
import { createAppContainer } from '@/engine/di/Container';
import type { SceneManager } from '@engine/scene/SceneManager';
import { TYPES as ENGINE_TYPES } from '@engine/di/Symbols';
import type { SolarSystemScene } from '@game/scenes/SolarSystem.scene';
import { OrbitCameraRig } from '@engine/render/CameraRig';
import type { GameLoop } from '@engine/loop/GameLoop';
import { TYPES } from '@game/di/Symbols';
import { bindGame } from './game/di/bindGame';
import { Keyboard } from '@engine/input/Keyboard';

function main() {
    const appRoot = document.getElementById('app')!;
    const container = createAppContainer(appRoot);
    bindGame(container);

    const sceneManager = container.get<SceneManager>(ENGINE_TYPES.SceneManager);
    const gameLoop = container.get<GameLoop>(ENGINE_TYPES.GameLoop);
    const cameraRig = container.get<OrbitCameraRig>(ENGINE_TYPES.OrbitCameraRig);
    const gameplayScene = container.get<SolarSystemScene>(TYPES.SolarSystemScene);
    const keyboard = container.get<Keyboard>(Keyboard);

    keyboard.attach();

    cameraRig.camera.position.setZ(12);

    // must not be unbound like passing (sceneManager.start)
    sceneManager.setCameraRig(cameraRig);
    sceneManager.setScene(gameplayScene).then(() => gameLoop.start());
}

main();
