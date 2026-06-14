import { NextResponse } from "next/server";
import { teamService } from "../../server/services/team.service";

export async function PUT(request: Request) { // Removido o { params }
  try {
    // Extrai os query parameters da URL da requisição
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id"); // Pega o valor do '?id='

    console.log({ id }); // Agora vai printar: "2"

    if (!id) {
      return NextResponse.json(
        { error: "ID do time é obrigatório para atualização." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { state } = body;
    
    if (!state) {
      return NextResponse.json(
        { error: "Dados inválidos. 'state' é obrigatório." },
        { status: 400 }
      );
    }
    
    const updatedTeam = await teamService.updateWin(id, { winned: state });
    if (!updatedTeam) {
      return NextResponse.json(
        { error: "Time não encontrado para atualização." },
        { status: 404 }
      );
    }

    return NextResponse.json(updatedTeam, { status: 200 });
  } catch (error) {
    console.error("Error updating team:", error);
    return NextResponse.json(
      { error: "Erro interno ao atualizar o time." },
      { status: 500 }
    );
  }
}