import { Container } from 'inversify';
import { TYPES } from './Symbols';
import { Viewport } from '../rendering/Viewport';
import { type CameraRig, OrbitCameraRig } from '../rendering/CameraRig';
import { Renderer } from '../rendering/Renderer';
import { SolarSystemScene } from '../scenes/SolarSystem.scene';
import { SceneManager } from '../scenes/SceneManager';

export function createAppContainer(rootElement: HTMLElement): Container {
    const container = new Container();

    container.bind<HTMLElement>(TYPES.ContainerElement).toConstantValue(rootElement);
    container.bind<Viewport>(TYPES.Viewport).to(Viewport).inSingletonScope();
    container.bind<Renderer>(TYPES.Renderer).to(Renderer).inSingletonScope();
    container.bind<SceneManager>(TYPES.SceneManager).to(SceneManager).inSingletonScope();

    container.bind<CameraRig>(TYPES.OrbitCameraRig).to(OrbitCameraRig).inTransientScope();
    container
        .bind<SolarSystemScene>(TYPES.SolarSystemScene)
        .to(SolarSystemScene)
        .inTransientScope();

    return container;
}
