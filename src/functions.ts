import { Position } from './types';
import { isObstacle } from './obstacles';
import { portalConfig } from './config';

// Obstacles moved to obstacles.ts

// Helper function to check if character is on a portal
export const isOnPortal = (position: Position): boolean => {
  return (position.x === portalConfig.entrance.x && position.y === portalConfig.entrance.y) ||
         (position.x === portalConfig.exit.x && position.y === portalConfig.exit.y);
};

// Game command functions
export const moveUp = (currentPosition: Position): Position | null => {
  if (currentPosition.y > 0) {
    const newPosition = { ...currentPosition, y: currentPosition.y - 1 };
    if (isObstacle(newPosition)) {
      return null;
    }
    return newPosition;
  }
  return null;
};

export const moveDown = (currentPosition: Position): Position | null => {
  if (currentPosition.y < 9) {
    const newPosition = { ...currentPosition, y: currentPosition.y + 1 };
    if (isObstacle(newPosition)) {
      return null;
    }
    return newPosition;
  }
  return null;
};

export const moveLeft = (currentPosition: Position): Position | null => {
  if (currentPosition.x > 0) {
    const newPosition = { ...currentPosition, x: currentPosition.x - 1 };
    if (isObstacle(newPosition)) {
      return null;
    }
    return newPosition;
  }
  return null;
};

export const moveRight = (currentPosition: Position): Position | null => {
  if (currentPosition.x < 9) {
    const newPosition = { ...currentPosition, x: currentPosition.x + 1 };
    if (isObstacle(newPosition)) {
      return null;
    }
    return newPosition;
  }
  return null;
};

export const activatePortal = (currentPosition: Position): Position | null => {
  if (isOnPortal(currentPosition)) {
    if (currentPosition.x === portalConfig.entrance.x && currentPosition.y === portalConfig.entrance.y) {
      // From entrance (2,0) to exit (2,6)
      return { ...portalConfig.exit };
    } else if (currentPosition.x === portalConfig.exit.x && currentPosition.y === portalConfig.exit.y) {
      // From exit (2,6) to entrance (2,0)
      return { ...portalConfig.entrance };
    }
  }
  return null;
};

// Safety check: Ensure character never ends up on the river (row 4)
export const ensureSafePosition = (position: Position, previousPosition: Position): Position => {
  // Generic safety: if resulting tile is an obstacle, stay where you were
  if (isObstacle(position)) {
    return previousPosition;
  }
  return position;
};

export interface GameAPICallbacks {
  getPosition: () => Position;
  setPosition: (newPosition: Position) => void;
  addHistory: (message: string) => void;
}

export type EnqueueAction = (label: string, action: () => void) => void;

// Create an API that exposes functions to be called directly by user scripts.
// These methods enqueue actions that will read/write the position internally via the provided callbacks.
export function createGameAPI(callbacks: GameAPICallbacks, enqueue: EnqueueAction) {
  return {
    moveUp(): void {
      enqueue('moveUp()', () => {
        const current = callbacks.getPosition();
        if (current.y === 0) {
          callbacks.addHistory('Cannot move up: Already at top edge (y=0)');
          return;
        }
        const candidate = { ...current, y: current.y - 1 };
        if (isObstacle(candidate)) {
          callbacks.addHistory(`Blocked by obstacle at (${candidate.x},${candidate.y})`);
          return;
        }
        const safe = ensureSafePosition(candidate, current);
        callbacks.setPosition(safe);
        callbacks.addHistory('moveUp()');
      });
    },
    moveDown(): void {
      enqueue('moveDown()', () => {
        const current = callbacks.getPosition();
        if (current.y === 9) {
          callbacks.addHistory('Cannot move down: Already at bottom edge (y=9)');
          return;
        }
        const candidate = { ...current, y: current.y + 1 };
        if (isObstacle(candidate)) {
          callbacks.addHistory(`Blocked by obstacle at (${candidate.x},${candidate.y})`);
          return;
        }
        const safe = ensureSafePosition(candidate, current);
        callbacks.setPosition(safe);
        callbacks.addHistory('moveDown()');
      });
    },
    moveLeft(): void {
      enqueue('moveLeft()', () => {
        const current = callbacks.getPosition();
        if (current.x === 0) {
          callbacks.addHistory('Cannot move left: Already at left edge (x=0)');
          return;
        }
        const candidate = { ...current, x: current.x - 1 };
        if (isObstacle(candidate)) {
          callbacks.addHistory(`Blocked by obstacle at (${candidate.x},${candidate.y})`);
          return;
        }
        const safe = ensureSafePosition(candidate, current);
        callbacks.setPosition(safe);
        callbacks.addHistory('moveLeft()');
      });
    },
    moveRight(): void {
      enqueue('moveRight()', () => {
        const current = callbacks.getPosition();
        if (current.x === 9) {
          callbacks.addHistory('Cannot move right: Already at right edge (x=9)');
          return;
        }
        const candidate = { ...current, x: current.x + 1 };
        if (isObstacle(candidate)) {
          callbacks.addHistory(`Blocked by obstacle at (${candidate.x},${candidate.y})`);
          return;
        }
        const safe = ensureSafePosition(candidate, current);
        callbacks.setPosition(safe);
        callbacks.addHistory('moveRight()');
      });
    },
    portal(): void {
      enqueue('portal()', () => {
        const current = callbacks.getPosition();
        if (!isOnPortal(current)) {
          callbacks.addHistory('Portal command only works when standing on either portal at (2,0) or (2,6). Use moveUp(), moveDown(), moveLeft(), or moveRight() to get there first.');
          return;
        }
        let destination = current;
        if (current.x === portalConfig.entrance.x && current.y === portalConfig.entrance.y) {
          destination = { ...portalConfig.exit };
        } else if (current.x === portalConfig.exit.x && current.y === portalConfig.exit.y) {
          destination = { ...portalConfig.entrance };
        }
        if (isObstacle(destination)) {
          callbacks.addHistory(`Cannot teleport: obstacle at (${destination.x},${destination.y})`);
          return;
        }
        const safe = ensureSafePosition(destination, current);
        callbacks.setPosition(safe);
        callbacks.addHistory('portal()');
      });
    }
  } as const;
}

// Command validation function
// Text-command validation/execution removed to simplify API (we now execute functions directly)
