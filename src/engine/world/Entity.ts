export class Entity {
    private components = new Map<Function, object>();
    private cleanupMethods: (() => void)[] = [];

    constructor(private readonly _name: string) {}

    public get name() {
        return this._name;
    }

    add(component: object): void {
        if (this.components.get(component.constructor) !== undefined) {
            throw new Error('Can not add duplicate component for ' + this._name);
        }
        this.components.set(component.constructor, component);
    }

    // type for class (constructor) which returns T when instantiating
    get<T>(type: new (...args: any[]) => T): T | undefined {
        for (const component of this.components.values()) {
            if (component instanceof type) return component;
        }
        return undefined;
    }

    onDestroy(cleanup: () => void): void {
        this.cleanupMethods.push(cleanup);
    }

    dispose() {
        for (const method of this.cleanupMethods) {
            method();
        }
    }
}
