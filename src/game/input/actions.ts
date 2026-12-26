export const inputActions = {
    moveForward: 'KeyW',
    moveBackward: 'KeyS',
    moveLeft: 'KeyA',
    moveRight: 'KeyD',
    sprint: 'ShiftLeft',
    moveUp: 'Space',
    moveDown: 'KeyC',
};

export type Action = keyof typeof inputActions;
