// "use client";

// import { useEffect, useState } from "react";

// export default function GamePage() {
//   const [teamId, setTeamId] = useState<string>("");

//   useEffect(() => {
//     // Busca o ID que guardamos no momento da criação
//     const cachedTeamId = sessionStorage.getItem("teamId");
//     if (cachedTeamId) {
//       setTeamId(cachedTeamId);
//     }
//   }, []);

//   return (
//     <div className="p-6 font-sans">
//       <h1 className="text-xl font-bold">Painel do Jogo</h1>
//       <div className="mt-4 p-3 bg-slate-100 rounded-lg border text-slate-700">
//         <strong>team-ID:</strong> {teamId}
//       </div>
//     </div>
//   );
// }

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import MazeCanvas from "@/src/components/game/MazeCanvas";
import CommandsPanel from "@/src/components/game/CommandsPanel";

import { GameStage, getNextStage, MAZES, Position } from "@/src/lib/game/mazes";

import {
  animateCommands,
  Direction,
  simulateMaze,
} from "@/src/lib/game/game-engine";
import { useRouter } from "next/navigation";

type Team = {
  id: string;
  name: string;
  gameStage: GameStage;
  numberOfCommands: number;
};

const MAX_COMMANDS = 150;
const MAX_TESTS = 10;

export default function GamePage() {
  const [teamId, setTeamId] = useState("");

  const [team, setTeam] = useState<Team | null>(null);

  const [currentStage, setCurrentStage] = useState<GameStage>("LABIRINTO_1");

  const [commands, setCommands] = useState<Direction[]>([]);

  const [remainingTests, setRemainingTests] = useState(MAX_TESTS);

  const [isExecuting, setIsExecuting] = useState(false);

  const [activeCommandIndex, setActiveCommandIndex] = useState(-1);

  const currentMazeData = useMemo(() => MAZES[currentStage], [currentStage]);

  const [robot, setRobot] = useState<Position>(currentMazeData.start);
  const router = useRouter();
  //
  // TEAM ID
  //
  useEffect(() => {
    const id = sessionStorage.getItem("teamId");

    if (id) {
      setTeamId(id);
    }
  }, []);

  //
  // LOAD TEAM
  //
  useEffect(() => {
    if (!teamId) return;

    const loadTeam = async () => {
      const response = await fetch(`/api/teams?id=${teamId}`);

      const data = await response.json();

      setTeam(data);
      setCurrentStage(data.gameStage);
    };

    loadTeam();
  }, [teamId]);

  //
  // RESET ROBOT AO TROCAR DE FASE
  //
  useEffect(() => {
    setRobot(MAZES[currentStage].start);
  }, [currentStage]);

  //
  // UPDATE BACKEND
  //
  useEffect(() => {
    if (!teamId) return;

    const interval = setInterval(async () => {
      try {
        await fetch(`/api/teams?id=${teamId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            numberOfCommands: commands.length,
            gameStage: currentStage,
          }),
        });
      } catch {}
    }, 30000);

    return () => clearInterval(interval);
  }, [teamId, commands.length, currentStage]);

  const resetRobot = useCallback(() => {
    setRobot(MAZES[currentStage].start);
    setActiveCommandIndex(-1);
  }, [currentStage]);

  const addCommand = useCallback(
    (command: Direction) => {
      if (isExecuting) return;

      if (commands.length >= MAX_COMMANDS) {
        alert(`Limite máximo de ${MAX_COMMANDS} comandos.`);
        return;
      }

      setCommands((prev) => [...prev, command]);
    },
    [commands.length, isExecuting],
  );

  const removeLastCommand = useCallback(() => {
    if (isExecuting) return;

    setCommands((prev) => prev.slice(0, -1));
  }, [isExecuting]);

  const clearCommands = useCallback(() => {
    if (isExecuting) return;

    setCommands([]);
    resetRobot();
  }, [isExecuting, resetRobot]);

  //
  // TECLADO
  //
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowUp") {
        addCommand("UP");
      }

      if (event.key === "ArrowDown") {
        addCommand("DOWN");
      }

      if (event.key === "ArrowLeft") {
        addCommand("LEFT");
      }

      if (event.key === "ArrowRight") {
        addCommand("RIGHT");
      }

      if (event.key === "Backspace") {
        event.preventDefault();
        removeLastCommand();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [addCommand, removeLastCommand]);

  //
  // TESTAR
  //
  const handleTest = async () => {
    if (isExecuting) return;

    if (remainingTests <= 0) return;

    if (commands.length === 0) return;

    setRemainingTests((v) => v - 1);

    setIsExecuting(true);

    const result = await animateCommands(
      currentMazeData.maze,
      currentMazeData.start,
      commands,
      (position, index) => {
        setRobot(position);
        setActiveCommandIndex(index);
      },
      200,
    );

    if (result.wallCollision && remainingTests - 1 <= 0) {
      alert("Você esgotou as tentativas de teste e colidiu com uma parede.");

      setCommands([]);
    }

    setTimeout(() => {
      resetRobot();
      setIsExecuting(false);
    }, 300);
  };

  //
  // CONCLUIR
  //
  const handleFinish = async () => {
    if (isExecuting) return;

    if (commands.length === 0) return;

    setIsExecuting(true);

    const result = await animateCommands(
      currentMazeData.maze,
      currentMazeData.start,
      commands,
      (position, index) => {
        setRobot(position);
        setActiveCommandIndex(index);
      },
      200,
    );

    if (!result.success) {
      alert("Fase não concluída. Os comandos foram apagados.");

      setCommands([]);
      resetRobot();
      setIsExecuting(false);
      return;
    }

    const nextStage = getNextStage(currentStage);

    if (!nextStage) {
      alert("Parabéns! Todas as fases foram concluídas.");

      setCommands([]);
      resetRobot();
      setIsExecuting(false);

      await fetch(`/api/teams/win?id=${teamId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          state: true,
        })
      })

      router.replace('/win')

      return;
    }

    await fetch(`/api/teams?id=${teamId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        numberOfCommands: 0,
        gameStage: nextStage,
      }),
    });

    alert("Fase concluída!");

    setCurrentStage(nextStage);
    setCommands([]);
    setRemainingTests(MAX_TESTS);

    setIsExecuting(false);
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-sky-600 via-blue-700 to-indigo-900 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white/90 backdrop-blur rounded-3xl p-6 mb-6 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-4xl font-black text-slate-800">
                LABIRINTO ROBÓTICO
              </h1>

              <p className="text-slate-600">Equipe: {team?.name ?? "..."}</p>
            </div>

            <div className="flex gap-3">
              <div className="bg-sky-100 px-4 py-3 rounded-xl">
                <div className="text-xs text-slate-500">FASE</div>

                <div className="font-bold">
                  {currentStage.replace("_", " ")}
                </div>
              </div>

              <div className="bg-orange-100 px-4 py-3 rounded-xl">
                <div className="text-xs text-slate-500">COMANDOS</div>

                <div className="font-bold">
                  {commands.length}/{MAX_COMMANDS}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr_420px] gap-6">
          <div className="bg-white rounded-3xl p-6 shadow-2xl">
            <MazeCanvas maze={currentMazeData.maze} robot={robot} />
          </div>

          <CommandsPanel
            commands={commands}
            activeCommandIndex={activeCommandIndex}
            remainingExecutions={remainingTests}
            isExecuting={isExecuting}
            onAddCommand={addCommand}
            onRemoveLast={removeLastCommand}
            onClear={clearCommands}
            onTest={handleTest}
            onFinish={handleFinish}
          />
        </div>
      </div>
    </div>
  );
}
