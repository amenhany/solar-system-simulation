import type { World } from "@/engine/world/World";
import * as THREE from "three";
import { STLLoader } from "three/addons/loaders/STLLoader.js";
import asteroidUrl from "@game/assets/models/asteroid.stl?url";
import { createPlanet, type GenericPlanetOpts } from "./Planet.prefab";
import type { AssetStore } from "@/engine/assets/AssetStore";

export async function createAsteroid(
  world: World,
  assets: AssetStore,
  options: GenericPlanetOpts,
) {
  const geometry = await new STLLoader().loadAsync(asteroidUrl);

  // center it, then scale its bounding sphere to the physics radius
  geometry.center();
  geometry.computeBoundingSphere();
  const s = options.radius / geometry.boundingSphere!.radius;
  geometry.scale(s, s, s);
  geometry.computeVertexNormals();

  const material = new THREE.MeshStandardMaterial({
    color: 0x8a8078,
    roughness: 1,
  });
  const mesh = new THREE.Mesh(geometry, material);

  return createPlanet(world, { name: "asteroid", material, mesh, ...options });
}
