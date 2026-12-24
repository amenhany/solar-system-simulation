import { Animator } from '@/engine/animation/Animator';
import type { Entity } from '@/engine/world/Entity';
import type { AssetStore } from '@engine/assets/AssetStore';
import type { World } from '@engine/world/World';
import playerUrl from '@game/assets/models/player.glb?url';
import * as THREE from 'three';
import { playerAnimations } from './Player.animations';
import { Rigidbody } from '@/engine/physics/Rigidbody';
import { PlayerState } from './Player.state';

type PlayerOptions = {
    position: THREE.Vector3;
    velocity?: THREE.Vector3;
    scale: number;
    halo?: boolean;
};

// center WITH the halo
// const MODEL_CENTER = new THREE.Vector3(0, 10.258751979727228, 0.08364459480379005);

// center WITHOUT halo
const MODEL_CENTER = new THREE.Vector3(0, 9.668000998934673, 0.08364459480379005);

export async function createPlayer(
    assets: AssetStore,
    world: World,
    options: PlayerOptions,
): Promise<Entity> {
    const playerModel = await assets.loadModel(playerUrl);
    const playerObj = assets.instantiate(playerModel);

    playerObj.position.sub(MODEL_CENTER);

    let haloMesh = null;
    let earringMesh = null;
    playerObj.traverse((child) => {
        // Find the halo and Potara earring regardless of how glTF sanitized the dots
        if (!options.halo && child.name.includes('GIMMICK-BIND01')) {
            haloMesh = child;
            haloMesh.visible = false;
        }
        if (child.name.includes('EQUIPMENT01')) {
            earringMesh = child;
            earringMesh.visible = false;
        }
    });

    playerObj.updateMatrixWorld(true);
    const root = new THREE.Group();
    root.add(playerObj);

    root.position.copy(options.position);
    root.scale.set(options.scale, options.scale, options.scale);

    const rigidbody = new Rigidbody(
        60,
        options.position,
        options.velocity ?? new THREE.Vector3(),
        new THREE.Quaternion(),
    );
    const playerState = new PlayerState();
    const animator = new Animator(
        playerAnimations,
        playerState,
        playerObj,
        playerModel.animations,
    );

    return world.spawn('player', root, playerState, rigidbody, animator);
}
