import type { Container } from 'inversify';
import { CelestialSystem } from '../physics/CelestialSystem';
import { TYPES as ENGINE_TYPES } from '@/engine/di/Symbols';
import type { System } from '@/engine/loop/System';
import type { PhysicsConfig } from '@/engine/physics/PhysicsConfig';
import { Universe } from '../physics/Universe';
import { SolarSystemScene } from '../scenes/SolarSystem.scene';
import { TYPES } from './Symbols';
import { InputActions } from '@/engine/input/InputActions';
import { inputActions, type Action } from '../input/actions';
import { Keyboard } from '@/engine/input/Keyboard';
import { PlayerController } from '../entities/player/Player.controller';
import { FollowCameraRig } from '../camera/FollowCameraRig';
import { EarthEffectsSystem } from '../entities/planet/earth/Earth.effects';
import { SoundtrackSystem } from '../audio/Soundtrack';
import { PlayerSoundSystem } from '../entities/player/Player.sounds';
import { SurroundingsSystem } from '../entities/player/Player.surroundings';

export function bindGame(container: Container) {
    container.bind<PlayerController>(PlayerController).toSelf().inSingletonScope();
    container.bind<System>(ENGINE_TYPES.System).toService(PlayerController);
    container.bind<CelestialSystem>(CelestialSystem).toSelf().inSingletonScope();
    container.bind<System>(ENGINE_TYPES.System).toService(CelestialSystem);
    container.bind<EarthEffectsSystem>(EarthEffectsSystem).toSelf().inSingletonScope();
    container.bind<System>(ENGINE_TYPES.System).toService(EarthEffectsSystem);
    container.bind<SoundtrackSystem>(SoundtrackSystem).toSelf().inSingletonScope();
    container.bind<System>(ENGINE_TYPES.System).toService(SoundtrackSystem);
    container.bind<PlayerSoundSystem>(PlayerSoundSystem).toSelf().inSingletonScope();
    container.bind<System>(ENGINE_TYPES.System).toService(PlayerSoundSystem);
    container.bind<SurroundingsSystem>(SurroundingsSystem).toSelf().inSingletonScope();
    container.bind<System>(ENGINE_TYPES.System).toService(SurroundingsSystem);
    container
        .bind<InputActions<Action>>(InputActions)
        .toDynamicValue((ctx) => new InputActions(ctx.get(Keyboard), inputActions))
        .inSingletonScope();

    container.bind<PhysicsConfig>(ENGINE_TYPES.PhysicsConfig).toConstantValue({
        fixedTimeStep: Universe.fixedTimeStep,
        interpolation: Universe.interpolation,
    });

    container.bind<FollowCameraRig>(FollowCameraRig).toSelf().inTransientScope();
    container
        .bind<SolarSystemScene>(TYPES.SolarSystemScene)
        .to(SolarSystemScene)
        .inTransientScope();
}
