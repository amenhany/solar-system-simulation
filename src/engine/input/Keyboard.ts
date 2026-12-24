import { injectable } from 'inversify';

@injectable()
export class Keyboard {
    private downListeners = new Map<string, Set<() => void>>();
    private upListeners = new Map<string, Set<() => void>>();
    private held = new Set<string>();

    attach(target: EventTarget = window): () => void {
        // use arrow functions to retain this
        const onKeyDown = (e: Event) => {
            const ke = e as KeyboardEvent;
            if (!ke.metaKey && !ke.ctrlKey && !ke.altKey) ke.preventDefault();
            if (ke.repeat) return;
            this.held.add(ke.code);
            const callbacks = this.downListeners.get(ke.code);
            if (!callbacks) return;
            for (const callback of callbacks) {
                callback();
            }
        };

        const onKeyUp = (e: Event) => {
            const ke = e as KeyboardEvent;
            this.held.delete(ke.code);
            const callbacks = this.upListeners.get(ke.code);
            if (!callbacks) return;
            for (const callback of callbacks) {
                callback();
            }
        };

        const onBlur = () => {
            this.held.clear();
        };

        target.addEventListener('keydown', onKeyDown);
        target.addEventListener('keyup', onKeyUp);
        target.addEventListener('blur', onBlur);

        return () => {
            target.removeEventListener('keydown', onKeyDown);
            target.removeEventListener('keyup', onKeyUp);
            target.removeEventListener('blur', onBlur);
            this.held.clear();
        };
    }

    onPressed(key: string, callback: () => void) {
        return this.addListener(key, callback, this.downListeners);
    }

    onReleased(key: string, callback: () => void) {
        return this.addListener(key, callback, this.upListeners);
    }

    private addListener(
        key: string,
        callback: () => void,
        list: Map<string, Set<() => void>>,
    ) {
        let s = list.get(key);
        if (!s) {
            s = new Set<() => void>();
            list.set(key, s);
        }

        // wrap so shared callbacks do not break
        const cb = () => callback();
        s.add(cb);

        return () => {
            const s = list.get(key);
            if (!s) return;
            s.delete(cb);
            if (s.size === 0) list.delete(key);
        };
    }

    isHeld(key: string) {
        return this.held.has(key);
    }
}
