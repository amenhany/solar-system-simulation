import { Container } from 'inversify';
import { TYPES } from './Symbols';
import { Viewport } from '@engine/render/Viewport';
import { type CameraRig, OrbitCameraRig } from '@engine/render/CameraRig';
import { RendererService } from '@engine/render/RendererService';
import { SolarSystemScene } from '@game/scenes/SolarSystem.scene';
import { SceneManager } from '@engine/scene/SceneManager';
import { CelestialSystem } from '@/game/physics/CelestialSystem';
import { GameLoop } from '../loop/GameLoop';
import type { System } from '../loop/System';
import type { PhysicsConfig } from '../physics/PhysicsConfig';
import { Universe } from '@/game/physics/Universe';
import { ViewSyncSystem } from '../render/ViewSyncSystem';
import { Scheduler } from '../loop/Scheduler';

export function createAppContainer(rootElement: HTMLElement): Container {
    const container = new Container();

    container.bind<HTMLElement>(TYPES.ContainerElement).toConstantValue(rootElement);
    container.bind<Viewport>(TYPES.Viewport).to(Viewport).inSingletonScope();
    container
        .bind<RendererService>(TYPES.RendererService)
        .to(RendererService)
        .inSingletonScope();
    container.bind<SceneManager>(TYPES.SceneManager).to(SceneManager).inSingletonScope();
    container.bind<Scheduler>(TYPES.Scheduler).to(Scheduler).inSingletonScope();
    container.bind<GameLoop>(TYPES.GameLoop).to(GameLoop).inSingletonScope();
    container.bind<CelestialSystem>(CelestialSystem).toSelf().inSingletonScope();
    container.bind<ViewSyncSystem>(ViewSyncSystem).toSelf().inSingletonScope();
    container.bind<System>(TYPES.System).toService(CelestialSystem); // to map to one instance
    container.bind<System>(TYPES.System).toService(ViewSyncSystem);
    container.bind<PhysicsConfig>(TYPES.PhysicsConfig).toConstantValue({
        fixedTimeStep: Universe.fixedTimeStep,
        interpolation: Universe.interpolation,
    });

    container.bind<CameraRig>(TYPES.OrbitCameraRig).to(OrbitCameraRig).inTransientScope();
    container
        .bind<SolarSystemScene>(TYPES.SolarSystemScene)
        .to(SolarSystemScene)
        .inTransientScope();

    return container;
}
