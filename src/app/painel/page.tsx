"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

import CMTLogo from "@/src/assets/logo-cmt.png";

// --- TIPAGENS ---
type TabType = "agrupamento" | "equipes";

export interface AlunoIdentificado {
  id: string;
  name: string;
}

interface Team {
  id: string;
  name: string;
  gameStage: string;
  winned: boolean;
  numberOfCommands: number;
  studants: {
    id: string;
    name: string;
    teamId: string | null;
    class?: string | null;
  }[];
}

// --- FUNÇÕES DE FETCH (API) ---
export async function fetchAlunos(
  setAlunos: (alunos: AlunoIdentificado[]) => void,
) {
  try {
    const res = await fetch("/api/studants", {
      // Corrigido para a rota de estudantes
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    if (!res.ok) throw new Error();
    const data = await res.json();
    setAlunos(data);
  } catch (error) {
    console.error("Error fetching students:", error);
    alert("Erro ao buscar estudantes!");
  }
}

export async function fetchEquipes(setEquipes: (equipes: Team[]) => void) {
  try {
    const res = await fetch("/api/teams", {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    if (!res.ok) throw new Error();
    const data = await res.json();
    setEquipes(data);
  } catch (error) {
    console.error("Error fetching teams:", error);
    alert("Erro ao buscar equipes!");
  }
}

// --- COMPONENTE PRINCIPAL ---
export default function PainelAdministrativo() {
  const router = useRouter();

  // Estados de Autenticação
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [inputSenha, setInputSenha] = useState("");

  // Estados de Navegação e Painel
  const [activeTab, setActiveTab] = useState<TabType>("agrupamento");

  // Agrupamento
  const [alunos, setAlunos] = useState<AlunoIdentificado[]>([]);
  const [equipesAgrupadas, setEquipesAgrupadas] = useState<
    AlunoIdentificado[][]
  >([]);
  const [showModal, setShowModal] = useState(false);
  const [buttonAgruparVisible, setButtonAgruparVisible] = useState(true);

  // Equipes
  const [equipes, setEquipes] = useState<Team[]>([]);
  const [expandedEquipeId, setExpandedEquipeId] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  // Verificação de cache no localStorage ao carregar a página
  useEffect(() => {
    const sessionAuth = localStorage.getItem("cmt_admin_authenticated");
    if (sessionAuth === "true") {
      setIsAuthenticated(true);
    }
    setAuthChecked(true);
  }, []);

  // Carregar alunos após autenticar
  useEffect(() => {
    if (!isAuthenticated) return;
    fetchAlunos(setAlunos);
  }, [isAuthenticated]);

  // Carregar equipes ao abrir a aba
  useEffect(() => {
    if (!isAuthenticated || activeTab !== "equipes") return;
    fetchEquipes(setEquipes);
  }, [activeTab, isAuthenticated]);

  // Função de Login manual
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Substitua pelo seu padrão de senha real
    if (inputSenha === "**********") {
      localStorage.setItem("cmt_admin_authenticated", "true");
      setIsAuthenticated(true);
    } else {
      alert("Senha incorreta!");
      setInputSenha("");
    }
  };

  // Logout (Opcional, limpa o cache)
  const handleLogout = () => {
    localStorage.removeItem("cmt_admin_authenticated");
    setIsAuthenticated(false);
    router.push("/");
  };

  const handleAgruparAlunos = () => {
    if (alunos.length === 0) return;

    const alunosEmbaralhados = [...alunos].sort(() => Math.random() - 0.5);
    const grupos: AlunoIdentificado[][] = [];

    for (let i = 0; i < alunosEmbaralhados.length; i += 3) {
      grupos.push(alunosEmbaralhados.slice(i, i + 3));
    }

    setEquipesAgrupadas(grupos);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setButtonAgruparVisible(false);
  };

  const handleAtualizarDados = async () => {
    setIsUpdating(true);
    await fetchEquipes(setEquipes);
    setIsUpdating(false);
  };

  const toggleEquipeExpand = (id: string) => {
    setExpandedEquipeId((current) => (current === id ? null : id));
  };

  // 1. Estado de carregamento inicial do LocalStorage
  if (!authChecked) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white font-sans">
        <p className="text-lg animate-pulse tracking-wide">
          Verificando credenciais de acesso...
        </p>
      </div>
    );
  }

  // 2. Tela de Login (Substituindo o prompt())
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4 font-sans">
        <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-md w-full border border-slate-200">
          <div className="flex flex-col items-center mb-6">
            <Image
              src={CMTLogo}
              alt="CMT Logo"
              width={90}
              height={55}
              className="object-contain mb-3"
              priority
            />
            <h2 className="text-xl font-extrabold text-slate-800 tracking-tight">
              Acesso Administrativo
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-1">
              Algoritmo de Labirintos
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Senha do Painel
              </label>
              <input
                type="password"
                value={inputSenha}
                onChange={(e) => setInputSenha(e.target.value)}
                placeholder="Digite a senha..."
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 text-sm font-semibold transition"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all uppercase tracking-wider text-xs cursor-pointer"
            >
              Entrar no Painel
            </button>
          </form>
        </div>
      </div>
    );
  }

  // 3. Painel Administrativo Autenticado
  return (
    <main className="min-h-screen bg-slate-50 font-sans antialiased">
      {/* Topbar / Header Superior */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-4">
            <Image
              src={CMTLogo}
              alt="CMT Logo"
              width={75}
              height={45}
              className="object-contain"
              priority
            />
            <div className="h-8 w-px bg-slate-200 hidden sm:block" />
            <div>
              <h1 className="text-xl font-extrabold text-slate-800 tracking-tight">
                Algoritmo de Labirintos - CMT
              </h1>
              <p className="text-xs font-semibold text-blue-600 tracking-wider uppercase">
                Painel Administrativo
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-xs text-slate-400 font-medium hidden md:block">
              Sessão Segura Protegida
            </div>
            <button
              onClick={handleLogout}
              className="text-xs font-bold text-red-500 hover:text-red-700 transition uppercase tracking-wider bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg cursor-pointer"
            >
              Sair
            </button>
          </div>
        </div>
      </header>

      {/* Container do Dashboard */}
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          {/* Menu Lateral de Abas de Navegação */}
          <nav className="flex flex-col gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
            <button
              onClick={() => setActiveTab("agrupamento")}
              className={`w-full text-left px-4 py-3.5 rounded-xl font-bold text-sm transition-all tracking-wide uppercase ${
                activeTab === "agrupamento"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                  : "bg-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              Lista de Alunos e Agrupamento
            </button>
            <button
              onClick={() => setActiveTab("equipes")}
              className={`w-full text-left px-4 py-3.5 rounded-xl font-bold text-sm transition-all tracking-wide uppercase ${
                activeTab === "equipes"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                  : "bg-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              Equipes e Atualizações
            </button>
          </nav>

          {/* Conteúdo Central/Direito Dinâmico */}
          <section className="md:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 min-h-105 flex flex-col justify-between">
            {/* ---------------- AÇAO 1: LISTA DE ALUNOS E AGRUPAMENTO ---------------- */}
            {activeTab === "agrupamento" && (
              <div className="grow flex flex-col justify-between h-full">
                <div>
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
                    <h2 className="text-base font-bold text-slate-800 uppercase tracking-wide">
                      Alunos Identificados
                    </h2>
                    <span className="bg-slate-100 flex gap-3 cursor-pointer hover:bg-slate-200 text-slate-700 font-bold px-3 py-1 rounded-full text-sm">
                      {alunos.length}
                      <button
                        onClick={() => fetchAlunos(setAlunos)}
                        className="cursor-pointer"
                      >
                        Atualizar
                      </button>
                    </span>
                  </div>

                  <div className="space-y-2 max-h-70 overflow-y-auto pr-1">
                    {alunos.map((aluno) => (
                      <div
                        key={aluno.id}
                        className="w-full text-center py-3 px-4 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100/70 transition"
                      >
                        {aluno.name}
                      </div>
                    ))}
                  </div>
                </div>

                {buttonAgruparVisible && (
                  <div className="pt-6 mt-4 border-t border-slate-100">
                    <button
                      onClick={handleAgruparAlunos}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-md hover:shadow-lg transition-all uppercase tracking-wider text-sm cursor-pointer"
                    >
                      Agrupar Alunos
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ---------------- AÇÃO 2: EQUIPES E ATUALIZAÇÕES ---------------- */}
            {activeTab === "equipes" && (
              <div className="grow flex flex-col justify-between h-full">
                <div>
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
                    <h2 className="text-base font-bold text-slate-800 uppercase tracking-wide">
                      Equipes Registradas
                    </h2>
                    <button
                      onClick={handleAtualizarDados}
                      disabled={isUpdating}
                      className="text-sm font-bold text-blue-600 hover:text-blue-800 transition uppercase tracking-wider flex items-center gap-1 disabled:opacity-50 cursor-pointer"
                    >
                      {isUpdating ? "Atualizando..." : "Atualizar"}
                    </button>
                  </div>

                  {/* Lista de Sanfona / Accordion das Equipes */}
                  <div className="space-y-3 max-h-85 overflow-y-auto pr-1">
                    {equipes.map((equipe) => {
                      const isExpanded = expandedEquipeId === equipe.id;
                      return (
                        <div
                          key={equipe.id}
                          className="border border-slate-200/80 rounded-xl overflow-hidden bg-slate-50/50 shadow-2xl shadow-slate-100"
                        >
                          <button
                            onClick={() => toggleEquipeExpand(equipe.id)}
                            className={"w-full flex items-center justify-between p-4 transition text-left"+` ${equipe.winned ? "bg-green-200/60 hover:bg-green-200/90" : "bg-slate-200/60 hover:bg-slate-200/90" }`}
                          >
                            <span className="font-extrabold text-slate-800 text-sm tracking-wide">
                              {equipe.name} {equipe.winned ? "(Vencedora)" : "kk"}
                            </span>
                            <div className="flex items-center gap-4 text-xs font-semibold text-slate-600">
                              <span>{equipe.numberOfCommands} COMANDOS</span>
                              <span className="h-3 w-px bg-slate-300" />
                              <span>FASE: {equipe.gameStage}</span>
                              <svg
                                className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2.5}
                                  d="M19 9l-7 7-7-7"
                                />
                              </svg>
                            </div>
                          </button>

                          {/* Gaveta Expandida (Alunos da Equipe) */}
                          {isExpanded && (
                            <div className="bg-slate-100/50 border-t border-slate-200/60 p-4 space-y-2">
                              {equipe.studants.map((member, idx) => (
                                <div
                                  key={idx}
                                  className="flex justify-between items-center text-xs py-1.5 border-b border-slate-200/40 last:border-0"
                                >
                                  <span className="font-bold text-slate-700">
                                    {member.name}
                                  </span>
                                  <span className="bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-500 font-medium">
                                    {member.class ? member.class : "Sem Turma"}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* ---------------- POP-UP/MODAL: ALUNOS AGRUPADOS ---------------- */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden flex flex-col transform transition-all scale-100">
            <div className="bg-blue-600 px-6 py-4 text-white flex justify-between items-center">
              <h3 className="text-base font-bold tracking-wide uppercase">
                Sugestão de Agrupamento Dinâmico
              </h3>
              <span className="text-xs bg-blue-700 font-semibold px-2.5 py-1 rounded-full">
                {equipesAgrupadas.length} Grupos
              </span>
            </div>

            <div className="p-6 overflow-y-auto max-h-100 space-y-4 bg-slate-50/50">
              {equipesAgrupadas.map((grupo, index) => (
                <div
                  key={index}
                  className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm"
                >
                  <h4 className="text-xs font-bold text-blue-600 tracking-wider uppercase mb-2">
                    Grupo {index + 1}
                  </h4>
                  <div className="space-y-1.5">
                    {grupo.map((aluno) => (
                      <p
                        key={aluno.id}
                        className="text-sm font-semibold text-slate-700 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100"
                      >
                        {aluno.name}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="px-6 py-4 border-t border-slate-100 bg-white flex justify-end">
              <button
                onClick={handleCloseModal}
                className="bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs uppercase tracking-wider px-6 py-3 rounded-xl shadow-md transition-all cursor-pointer"
              >
                Fechar e Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
