"use client";

type Position = {
  x: number;
  y: number;
};

type MazeCanvasProps = {
  maze: number[][];
  robot: Position;
};

export default function MazeCanvas({
  maze,
  robot,
}: MazeCanvasProps) {
  const cols = maze[0]?.length ?? 0;

  return (
    <div className="flex justify-center">
      <div
        className="grid bg-black rounded-2xl overflow-hidden shadow-2xl border-4 border-slate-900"
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        }}
      >
        {maze.flatMap((row, y) =>
          row.map((cell, x) => {
            const isRobot =
              robot.x === x &&
              robot.y === y;

            const isWall = cell === 1;
            const isExit = cell === 3;
            const isStart = cell === 2;

            return (
              <div
                key={`${x}-${y}`}
                className={`
                  relative
                  w-8
                  h-8
                  md:w-9
                  md:h-9
                  border-[0.5px]
                  border-slate-200
                  ${
                    isWall
                      ? "bg-slate-950"
                      : isExit
                      ? "bg-orange-500"
                      : isStart
                      ? "bg-emerald-500"
                      : "bg-white"
                  }
                `}
              >
                {isRobot && (
                  <div
                    className="
                      absolute
                      inset-0
                      flex
                      items-center
                      justify-center
                    "
                  >
                    <div
                      className="
                        w-4
                        h-4
                        rounded-full
                        bg-blue-600
                        shadow-lg
                        animate-pulse
                      "
                    />
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}