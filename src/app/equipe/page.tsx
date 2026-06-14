"use client";

import Link from "next/link";
import { useState, FormEvent, useEffect } from "react";
import { AlunoIdentificado, fetchAlunos } from "../painel/page";
import { useRouter } from "next/navigation";

type ClassType =
  | "6° Ano 'A'"
  | "6° Ano 'B'"
  | "6° Ano 'C'"
  | "7° Ano 'A'"
  | "7° Ano 'B'"
  | "7° Ano 'C'";

interface Participante {
  id: string; // Adicionado para chaves seguras na listagem
  name: string;
  class: ClassType;
}

export default function Equipe() {
  // Estados do Formulário da Equipe
  const [teamName, setTeamName] = useState("");
  const [alunos, setAlunos] = useState<AlunoIdentificado[]>([]);
  const [loadingAlunos, setLoadingAlunos] = useState(true);

  // Estados do Formulário de Alunos
  const [studentName, setStudentName] = useState("");
  const [selectedClass, setSelectedClass] = useState<ClassType | "">("");

  // Estado da Lista de Participantes
  const [participantes, setParticipantes] = useState<Participante[]>([]);

  const router = useRouter();

  useEffect(() => {
    (async () => {
      setLoadingAlunos(true);
      await fetchAlunos(setAlunos);
      setLoadingAlunos(false);
    })();
  }, []);

  // 1. Adiciona um participante temporariamente na lista da tela
  // 1. Adiciona um participante temporariamente na lista da tela
  const handleAddParticipant = (e: FormEvent) => {
    e.preventDefault();

    if (!studentName || !selectedClass) {
      alert("Por favor, preencha o nome do aluno e selecione uma turma.");
      return;
    }

    // Procura o aluno na lista original obtida do backend para pegar o ID real dele
    const alunoEncontrado = alunos.find((aluno) => aluno.name === studentName);

    if (!alunoEncontrado) {
      alert("Erro ao identificar o aluno. Selecione novamente.");
      return;
    }

    const hasParticipantName = participantes.some(
      (p) => p.id === alunoEncontrado.id,
    );
    if (hasParticipantName) {
      alert("Este aluno já foi adicionado à equipe.");
      return;
    }

    const novoParticipante: Participante = {
      id: alunoEncontrado.id, // Agora passamos o ID correto do banco do Prisma!
      name: studentName,
      class: selectedClass,
    };

    setParticipantes((prev) => [...prev, novoParticipante]);

    // Limpa apenas os campos do aluno para o próximo cadastro
    setStudentName("");
    setSelectedClass("");
  };
  // Remove um participante caso o usuário tenha errado
  const handleRemoveParticipant = (id: string) => {
    setParticipantes((prev) => prev.filter((p) => p.id !== id));
  };

  // 2. Envia a equipe completa com os participantes para o backend
  // 2. Envia a equipe completa com os participantes para o backend
  const handleCreateTeam = async () => {
    if (!teamName.trim()) {
      alert("Sua equipe precisa de um nome!");
      return;
    }

    if (participantes.length === 0) {
      alert("Adicione pelo menos um participante à equipe.");
      return;
    }

    // Formatando os dados exatamente como o TeamService espera receber
    const payload = {
      teamName: teamName.trim(),
      students: participantes.map((data) => (data)),
    };

    try {
      const response = await fetch("/api/teams", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erro desconhecido ao criar a equipe.");
      }

      alert(`Equipe "${data.name}" criada com sucesso!`);

      // Limpa a tela após o sucesso
      setTeamName("");
      setParticipantes([]);

      // === SEU NOVO CÓDIGO AQUI ===
      if (data.id) {
        sessionStorage.setItem("teamId", data.id);
        router.replace("/game");
      } else {
        alert("Erro: O ID da equipe não foi retornado pela API.");
      }
      // ============================

    } catch (error) {
      console.error("Erro ao salvar equipe:", error);
      alert(`Não foi possível criar a equipe: ${error}`);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-20">
          <h1 className="text-4xl mt-5 font-extrabold text-gray-900 tracking-tight">
            Cadastro de Equipe
          </h1>
          <p className="mt-3 text-lg text-gray-600 max-w-xl mx-auto">
            Preencha os dados abaixo, adicione os membros e inicie os desafios
            do{" "}
            <Link
              href="/"
              className="font-semibold text-blue-600 hover:underline"
            >
              Algoritmo de Labirintos - CMT
            </Link>
            .
          </p>
        </div>

        {/* Grid Principal (Formulário à esquerda, Lista à direita) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {/* Coluna 1: Formulários */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6">
            {/* Seção: Nome da Equipe */}
            <div>
              <label
                htmlFor="teamName"
                className="block text-sm font-semibold text-gray-800"
              >
                Nome da Equipe
              </label>
              <input
                type="text"
                id="teamName"
                placeholder="Ex: Os Decifradores"
                className="mt-1.5 block w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition sm:text-sm"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
              />
            </div>

            <hr className="border-gray-100" />

            {/* Seção: Adicionar Integrante */}
            <form onSubmit={handleAddParticipant} className="space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-gray-400">
                Adicionar Integrante
              </h2>

              <div>
                <label
                  htmlFor="studentName"
                  className="block text-sm font-medium text-gray-700"
                >
                  Nome do Aluno
                </label>
                <select
                  id="studentName"
                  className="mt-1.5 block w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition sm:text-sm"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                >
                  <option value="">
                    {loadingAlunos ? "Buscando..." : "Selecione seu nome"}
                  </option>
                  {alunos.map((aluno) => (
                    <option key={aluno.id} value={aluno.name}>
                      {aluno.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="selectedClass"
                  className="block text-sm font-medium text-gray-700"
                >
                  Turma
                </label>
                <select
                  id="selectedClass"
                  className="mt-1.5 block w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition sm:text-sm"
                  value={selectedClass}
                  onChange={(e) =>
                    setSelectedClass(e.target.value as ClassType | "")
                  }
                >
                  <option value="">Selecione uma turma</option>
                  <option value="6° Ano 'A'">6° Ano &apos;A&apos;</option>
                  <option value="6° Ano 'B'">6° Ano &apos;B&apos;</option>
                  <option value="6° Ano 'C'">6° Ano &apos;C&apos;</option>
                  <option value="7° Ano 'A'">7° Ano &apos;A&apos;</option>
                  <option value="7° Ano 'B'">7° Ano &apos;B&apos;</option>
                  <option value="7° Ano 'C'">7° Ano &apos;C&apos;</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition cursor-pointer"
              >
                Incluir na Lista
              </button>
            </form>
          </div>

          {/* Coluna 2: Visualização da Equipe e Envio */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col min-h-95">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center justify-between">
              <span>Integrantes da Equipe</span>
              <span className="px-2.5 py-0.5 text-xs bg-blue-50 text-blue-700 font-semibold rounded-full">
                {participantes.length}{" "}
                {participantes.length === 1 ? "aluno" : "alunos"}
              </span>
            </h2>

            {/* Lista de Alunos */}
            <div className="grow overflow-y-auto max-h-60 pr-1 space-y-2">
              {participantes.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 py-12 text-center">
                  <p className="text-sm">
                    Nenhum participante adicionado ainda.
                  </p>
                  <p className="text-xs mt-1">
                    Use o formulário ao lado para compor o grupo.
                  </p>
                </div>
              ) : (
                participantes.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-xl transition border border-gray-100 group"
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-800">
                        {item.name}
                      </p>
                      <p className="text-xs text-gray-500">{item.class}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveParticipant(item.id)}
                      className="text-gray-400 hover:text-red-500 p-1 rounded-lg transition text-xs font-medium cursor-pointer"
                      title="Remover integrante"
                    >
                      Remover
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Ação Final: Enviar tudo */}
            <div className="pt-4 mt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={handleCreateTeam}
                disabled={participantes.length === 0 || !teamName.trim()}
                className={`w-full py-3 px-4 rounded-xl shadow-md text-sm font-bold tracking-wide uppercase transition ${
                  participantes.length > 0 && teamName.trim()
                    ? "bg-green-600 hover:bg-green-700 text-white cursor-pointer hover:shadow-lg"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed"
                }`}
              >
                Criar Equipe
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
