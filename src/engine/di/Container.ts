import { Container } from 'inversify';
import { TYPES } from './Symbols';
import { Viewport } from '@engine/render/Viewport';
import { type CameraRig, OrbitCameraRig } from '@engine/render/CameraRig';
import { RendererService } from '@engine/render/RendererService';
import { SceneManager } from '@engine/scene/SceneManager';
import { GameLoop } from '../loop/GameLoop';
import type { System } from '../loop/System';
import { ViewSyncSystem } from '../render/ViewSyncSystem';
import { Scheduler } from '../loop/Scheduler';
import { Keyboard } from '@engine/input/Keyboard';
import { AssetStore } from '../assets/AssetStore';
import { AnimationSystem } from '../animation/AnimationSystem';
import { AudioManager } from '../audio/AudioManager';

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
    container.bind<ViewSyncSystem>(ViewSyncSystem).toSelf().inSingletonScope();
    container.bind<System>(TYPES.System).toService(ViewSyncSystem); // to map to one instance
    container.bind<AnimationSystem>(AnimationSystem).toSelf().inSingletonScope();
    container.bind<System>(TYPES.System).toService(AnimationSystem);
    container.bind<Keyboard>(Keyboard).toSelf().inSingletonScope();
    container.bind<AudioManager>(AudioManager).toSelf().inSingletonScope();

    container.bind<CameraRig>(TYPES.OrbitCameraRig).to(OrbitCameraRig).inTransientScope();
    container.bind<AssetStore>(AssetStore).toSelf().inTransientScope();

    return container;
}
