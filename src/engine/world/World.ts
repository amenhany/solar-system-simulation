import { Entity } from './Entity';

export interface EntityListener {
    onSpawn(entity: Entity): void;
}

export class World {
    private readonly entities = new Set<Entity>();
    private readonly listeners = new Set<EntityListener>();

    spawn(name: string, ...components: object[]): Entity {
        const entity = new Entity(name);
        for (const component of components) {
            entity.add(component);
        }

        this.entities.add(entity);
        for (const listener of this.listeners) {
            listener.onSpawn(entity);
        }

        return entity;
    }

    destroy(entity: Entity): void {
        this.entities.delete(entity);
        entity.dispose();
    }

    clear(): void {
        for (const entity of this.entities) {
            entity.dispose();
        }
        this.entities.clear();
    }

    subscribe(listener: EntityListener): () => void {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }
}
