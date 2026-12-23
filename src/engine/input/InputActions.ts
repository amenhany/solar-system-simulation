import { inject, injectable } from 'inversify';
import { Keyboard } from './Keyboard';

@injectable()
export class InputActions<Action extends string> {
    constructor(
        @inject(Keyboard) private readonly kb: Keyboard,
        private bindings: Record<Action, string>,
    ) {}

    onPressed(action: Action, callback: () => void) {
        const code = this.bindings[action];
        return this.kb.onPressed(code, callback);
    }

    onReleased(action: Action, callback: () => void) {
        const code = this.bindings[action];
        return this.kb.onReleased(code, callback);
    }

    isHeld(action: Action) {
        return this.kb.isHeld(this.bindings[action]);
    }

    axis(left: Action, right: Action) {
        const l = this.kb.isHeld(this.bindings[left]) ? 1 : 0;
        const r = this.kb.isHeld(this.bindings[right]) ? 1 : 0;
        return r - l;
    }
}
