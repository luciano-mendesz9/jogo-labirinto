import { NextResponse } from "next/server";
import { teamService } from "../server/services/team.service"; // Ajuste o caminho se necessário

interface RouteParams {
  params: Promise<{
    id?: string[];
  }>;
}

// ROTA GET: Trata tanto /api/teams quanto /api/teams/[...id]
export async function GET(request: Request, { params }: RouteParams) {
  try {
   // const resolvedParams = await params;
    // Pega o primeiro elemento do array se ele existir
   // const id = resolvedParams?.id || null;

   const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");


    const result = await teamService.getTeams(id || undefined);

    // Se um ID foi passado mas nada foi encontrado, retorna 404
    if (!result) {
      return NextResponse.json(
        { error: "Time não encontrado." }, 
        { status: 404 }
      );
    }

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Error fetching teams:", error);
    return NextResponse.json(
      { error: "Erro interno ao buscar times." },
      { status: 500 }
    );
  }
}

// ROTA POST: Criação do time
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { teamName, students } = body;

    // Validação básica dos dados de entrada
    if (!teamName || !Array.isArray(students) || students.length === 0) {
      return NextResponse.json(
        { error: "Dados inválidos. 'teamName' e uma lista de 'students' são obrigatórios." },
        { status: 400 }
      );
    }

    const createdTeam = await teamService.createTeam({ teamName, students });
    
    return NextResponse.json(createdTeam, { status: 201 });
  } catch (error) {
    console.error("Error creating team:", error);
    return NextResponse.json(
      { error: "Erro interno ao criar o time." },
      { status: 500 }
    );
  }
}

// ROTA PUT: Atualização do estágio do jogo e número de comandos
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
    const { gameStage, numberOfCommands } = body;
    
    if (!gameStage || typeof numberOfCommands !== "number") {
      return NextResponse.json(
        { error: "Dados inválidos. 'gameStage' e 'numberOfCommands' são obrigatórios." },
        { status: 400 }
      );
    }
    
    const updatedTeam = await teamService.updateTeam(id, { gameStage, numberOfCommands });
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