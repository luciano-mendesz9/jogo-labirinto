"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function GameLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [canAccess, setCanAccess] = useState(false);

  useEffect(() => {
    const cachedTeamId = sessionStorage.getItem("teamId");

    if (!cachedTeamId) {
      // Se não houver cache, manda de volta para a home
      router.push("/");
    } else {
      // Se houver, libera a renderização dos filhos (GamePage)
      setCanAccess(true);
    }
  }, [router]);

  // Enquanto verifica o cache, exibe uma tela de carregamento simples
  if (!canAccess) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <p className="animate-pulse">Validando acesso da equipe...</p>
      </div>
    );
  }

  return children;
}
