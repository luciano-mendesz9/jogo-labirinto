"use client";

type Direction =
  | "UP"
  | "DOWN"
  | "LEFT"
  | "RIGHT";

type CommandsPanelProps = {
  commands: Direction[];

  activeCommandIndex?: number;

  remainingExecutions: number;

  isExecuting: boolean;

  onAddCommand: (command: Direction) => void;

  onRemoveLast: () => void;

  onClear: () => void;

  onTest: () => void;

  onFinish: () => void;
};

const icons = {
  UP: "↑",
  DOWN: "↓",
  LEFT: "←",
  RIGHT: "→",
};

export default function CommandsPanel({
  commands,
  activeCommandIndex = -1,
  remainingExecutions,
  isExecuting,
  onAddCommand,
  onRemoveLast,
  onClear,
  onTest,
  onFinish,
}: CommandsPanelProps) {
  return (
    <div className="w-full max-w-[540px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-3 text-slate-900 content-start">

      {/* COMANDOS */}
      <div className="bg-white rounded-2xl shadow-xl p-3 md:col-start-1 md:row-start-1">

        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-xl">
            Comandos
          </h2>

          <span className="text-sm text-slate-500">
            {commands.length}/150    
          </span>
        </div>

        <div
          className="
            h-[280px]
            overflow-y-auto
            bg-slate-100
            rounded-xl
            p-3
          "
        >
          <div className="grid grid-cols-4 gap-2">
            {commands.map((command, index) => (
              <div
                key={index}
                className={`
                  w-full
                  aspect-square
                  rounded-xl
                  flex
                  items-center
                  justify-center
                  font-bold
                  text-lg
                  transition-all
                  ${
                    activeCommandIndex === index
                      ? "bg-slate-900 text-white scale-110"
                      : "bg-white border"
                  }
                `}
              >
                {icons[command]}
              </div>
            ))}
          </div>

          {commands.length === 0 && (
            <div className="h-full flex items-center justify-center text-slate-400">
              Nenhum comando adicionado
            </div>
          )}
        </div>
      </div>

      {/* AÇÕES */}
      <div className="bg-white rounded-2xl shadow-xl p-4 flex flex-col gap-3 md:col-span-2 md:row-start-2">

        <button
          disabled={
            remainingExecutions === 0 ||
            isExecuting
          }
          onClick={onTest}
          className="
            h-14
            rounded-xl
            font-bold
            text-white
            bg-blue-600
            hover:bg-blue-700
            disabled:bg-slate-400
            disabled:cursor-not-allowed
          "
        >
          TESTAR ({remainingExecutions})
        </button>

        <button
          disabled={isExecuting}
          onClick={onFinish}
          className="
            h-14
            rounded-xl
            font-bold
            text-white
            bg-emerald-600
            hover:bg-emerald-700
          "
        >
          CONCLUIR FASE
        </button>

        <button
          disabled={isExecuting}
          onClick={onClear}
          className="
            h-14
            rounded-xl
            font-bold
            text-white
            bg-red-600
            hover:bg-red-700
          "
        >
          LIMPAR
        </button>
      </div>

      {/* CONTROLE */}
      <div className="bg-white rounded-2xl shadow-xl p-3 md:col-start-2 md:row-start-1">

        <h3 className="font-bold text-center text-xl mb-4">
          Controle
        </h3>

        <div className="grid grid-cols-3 gap-3">

          <div />

          <button
            onClick={() => onAddCommand("UP")}
            disabled={isExecuting}
            className="
              h-16
              rounded-xl
              bg-sky-500
              text-white
              text-3xl
              font-bold
              hover:scale-105
              transition
            "
          >
            ↑
          </button>

          <div />

          <button
            onClick={() => onAddCommand("LEFT")}
            disabled={isExecuting}
            className="
              h-16
              rounded-xl
              bg-orange-500
              text-white
              text-3xl
              font-bold
              hover:scale-105
              transition
            "
          >
            ←
          </button>

          <button
            onClick={onRemoveLast}
            disabled={isExecuting}
            className="
              h-16
              rounded-xl
              bg-red-500
              text-white
              text-xl
              font-bold
              hover:scale-105
              transition
            "
          >
            ⌫
          </button>

          <button
            onClick={() => onAddCommand("RIGHT")}
            disabled={isExecuting}
            className="
              h-16
              rounded-xl
              bg-green-500
              text-white
              text-3xl
              font-bold
              hover:scale-105
              transition
            "
          >
            →
          </button>

          <div />

          <button
            onClick={() => onAddCommand("DOWN")}
            disabled={isExecuting}
            className="
              h-16
              rounded-xl
              bg-purple-500
              text-white
              text-3xl
              font-bold
              hover:scale-105
              transition
            "
          >
            ↓
          </button>

          <div />
        </div>
      </div>
    </div>
  );
}
