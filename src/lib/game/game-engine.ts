import { Position } from "./mazes";

export type Direction =
  | "UP"
  | "DOWN"
  | "LEFT"
  | "RIGHT";

export type SimulationResult = {
  success: boolean;
  wallCollision: boolean;
  finalPosition: Position;
};

export function movePosition(
  position: Position,
  direction: Direction
): Position {
  switch (direction) {
    case "UP":
      return {
        x: position.x,
        y: position.y - 1,
      };

    case "DOWN":
      return {
        x: position.x,
        y: position.y + 1,
      };

    case "LEFT":
      return {
        x: position.x - 1,
        y: position.y,
      };

    case "RIGHT":
      return {
        x: position.x + 1,
        y: position.y,
      };

    default:
      return position;
  }
}

export function isWall(
  maze: number[][],
  position: Position
): boolean {
  if (
    position.y < 0 ||
    position.y >= maze.length ||
    position.x < 0 ||
    position.x >= maze[0].length
  ) {
    return true;
  }

  return maze[position.y][position.x] === 1;
}

export function isExit(
  maze: number[][],
  position: Position
): boolean {
  return maze[position.y][position.x] === 3;
}

export function simulateMaze(
  maze: number[][],
  startPosition: Position,
  commands: Direction[]
): SimulationResult {
  let currentPosition = {
    ...startPosition,
  };

  for (const command of commands) {
    const nextPosition = movePosition(
      currentPosition,
      command
    );

    if (isWall(maze, nextPosition)) {
      return {
        success: false,
        wallCollision: true,
        finalPosition: currentPosition,
      };
    }

    currentPosition = nextPosition;

    if (isExit(maze, currentPosition)) {
      return {
        success: true,
        wallCollision: false,
        finalPosition: currentPosition,
      };
    }
  }

  return {
    success: false,
    wallCollision: false,
    finalPosition: currentPosition,
  };
}

export async function animateCommands(
  maze: number[][],
  startPosition: Position,
  commands: Direction[],
  onMove: (position: Position, index: number) => void,
  delay = 200
): Promise<SimulationResult> {
  let currentPosition = {
    ...startPosition,
  };

  for (let i = 0; i < commands.length; i++) {
    const nextPosition = movePosition(
      currentPosition,
      commands[i]
    );

    if (isWall(maze, nextPosition)) {
      return {
        success: false,
        wallCollision: true,
        finalPosition: currentPosition,
      };
    }

    currentPosition = nextPosition;

    onMove(currentPosition, i);

    if (isExit(maze, currentPosition)) {
      return {
        success: true,
        wallCollision: false,
        finalPosition: currentPosition,
      };
    }

    await new Promise((resolve) =>
      setTimeout(resolve, delay)
    );
  }

  return {
    success: false,
    wallCollision: false,
    finalPosition: currentPosition,
  };
}