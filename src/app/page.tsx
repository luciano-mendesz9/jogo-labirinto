"use client";

import { useState, useEffect } from "react";
import CMTLogo from "@/src/assets/logo-cmt.png";
import Image from "next/image";

export default function Home() {
  // Estado para controlar a visibilidade do botão do Painel (F7)
  const [showPainelButton, setShowPainelButton] = useState(false);

  // Escuta o evento de teclado global
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "F7") {
        event.preventDefault(); // Evita o comportamento padrão do navegador para o F7, se houver
        setShowPainelButton((prev) => !prev); // Alterna a visibilidade (clicar F7 de novo esconde)
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    // Limpa o evento quando o componente for desmontado
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  async function handleRegister() {
    const name = prompt("Digite seu nome completo:");
    if (name) {
      try {
        const response = await fetch("/api/studants", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ name }),
        });

        if (response.ok) {
          const student = await response.json();
          alert(`Estudante ${student.name} cadastrado com sucesso!`);
        } else {
          alert("Erro ao cadastrar estudante.");
        }
      } catch (error) {
        console.error("Error:", error);
        alert("Erro ao cadastrar estudante.");
      }
    } else {
      alert("Nome é obrigatório para cadastro.");
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4 antialiased">
      <div className="max-w-md w-full text-center space-y-8 bg-white p-8 rounded-2xl border border-slate-200/80 shadow-xl shadow-slate-100">
        {/* Logo */}
        <div className="flex justify-center">
          <Image
            src={CMTLogo}
            alt="CMT Logo"
            width={180}
            height={120}
            className="object-contain"
            priority
          />
        </div>

        {/* Título */}
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">
            Algoritmo de Labirintos
          </h1>
          <p className="text-xs font-bold text-blue-600 tracking-wider uppercase">
            Colégio Militar Tiradentes
          </p>
        </div>

        {/* Instruções */}
        <p className="text-sm text-slate-600 font-medium">
          Para cadastrar uma equipe, clique em{" "}
          <span className="font-semibold text-slate-800">
            &quot;INICIAR DESAFIOS&quot;
          </span>
          .
        </p>

        {/* Botões de Ação */}
        <div className="flex flex-col gap-4 w-full">
          <button
            onClick={handleRegister}
            className="w-full text-center font-bold py-4 bg-emerald-600 text-white rounded-xl shadow-md hover:bg-emerald-700 transition-all uppercase tracking-wide text-sm cursor-pointer"
          >
            Cadastrar meu nome
          </button>

          <a
            href="/equipe"
            className="w-full text-center font-bold py-4 bg-blue-600 text-white rounded-xl shadow-md hover:bg-blue-700 transition-all uppercase tracking-wide text-sm"
          >
            Iniciar Desafios
          </a>

          {/* Botão Condicional Secreto (Aparece ao pressionar F7) */}
          {showPainelButton && (
            <a
              href="/painel"
              className="w-full text-center font-bold py-4 bg-amber-600 text-white rounded-xl shadow-md hover:bg-amber-700 transition-all uppercase tracking-wide text-sm animate-fadeIn"
            >
              Painel de Jogo
            </a>
          )}
        </div>
      </div>
    </main>
  );
}
