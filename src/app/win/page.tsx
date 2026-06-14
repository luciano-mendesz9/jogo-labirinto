"use client";

import { useEffect, useState } from "react";

type Team = {
  id: string;
  name: string;
};

export default function Page() {
  const [team, setTeam] = useState<Team | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const teamId = sessionStorage.getItem("teamId");

    if (!teamId) {
      setLoading(false);
      return;
    }

    async function loadTeam() {
      try {
        const response = await fetch(
          `/api/teams?id=${teamId}`
        );

        const data = await response.json();

        setTeam(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    loadTeam();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-700 to-indigo-900">
        <div className="text-white text-2xl font-bold">
          Carregando...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-700 via-indigo-800 to-purple-900 p-6">
      <div className="max-w-3xl w-full bg-white rounded-3xl shadow-2xl p-10 text-center">

        <div className="text-8xl mb-6">🏆</div>

        <h1 className="text-5xl font-black text-slate-800 mb-4">
          PARABÉNS!
        </h1>

        <p className="text-2xl text-slate-600 mb-8">
          Vocês concluíram todos os desafios do
          Labirinto Robótico.
        </p>

        {team && (
          <div className="bg-slate-100 rounded-2xl p-6 mb-8">
            <div className="text-slate-500 text-sm uppercase tracking-wider">
              Equipe
            </div>

            <div className="text-4xl font-bold text-slate-800 mt-2">
              {team.name}
            </div>
          </div>
        )}

        <div className="space-y-4 text-slate-700 text-lg">
          <p>
            Vocês demonstraram lógica,
            estratégia, trabalho em equipe
            e persistência para chegar até aqui.
          </p>

          <p>
            Cada comando criado ajudou a
            superar os obstáculos e alcançar
            o objetivo final.
          </p>
        </div>

        <div className="mt-10 text-2xl font-bold text-emerald-600">
          Missão Concluída ✓
        </div>

      </div>
    </div>
  );
}