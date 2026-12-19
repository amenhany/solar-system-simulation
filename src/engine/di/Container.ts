import { Container } from 'inversify';
import { TYPES } from './Symbols';
import { Viewport } from '@engine/render/Viewport';
import { type CameraRig, OrbitCameraRig } from '@engine/render/CameraRig';
import { RendererService } from '@engine/render/RendererService';
import { SolarSystemScene } from '@game/scenes/SolarSystem.scene';
import { SceneManager } from '@engine/scene/SceneManager';

export function createAppContainer(rootElement: HTMLElement): Container {
    const container = new Container();

    container.bind<HTMLElement>(TYPES.ContainerElement).toConstantValue(rootElement);
    container.bind<Viewport>(TYPES.Viewport).to(Viewport).inSingletonScope();
    container
        .bind<RendererService>(TYPES.RendererService)
        .to(RendererService)
        .inSingletonScope();
    container.bind<SceneManager>(TYPES.SceneManager).to(SceneManager).inSingletonScope();

    container.bind<CameraRig>(TYPES.OrbitCameraRig).to(OrbitCameraRig).inTransientScope();
    container
        .bind<SolarSystemScene>(TYPES.SolarSystemScene)
        .to(SolarSystemScene)
        .inTransientScope();

    return container;
}
