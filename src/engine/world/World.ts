import { Entity } from './Entity';

export class World {
    private readonly entities = new Set<Entity>();

    spawn(name: string): Entity {
        const entity = new Entity(name);
        this.entities.add(entity);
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
}
