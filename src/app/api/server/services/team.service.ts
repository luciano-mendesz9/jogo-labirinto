import { prisma } from "../lib/prisma";

interface CreateTeamInput {
  teamName: string;
  students: {id: string, class: string, name: string}[]; // Array com os nomes dos estudantes
}

export const teamService = {
  // Busca um time específico ou todos os times
  async getTeams(id?: string) {
    if (id) {
      return await prisma.team.findUnique({
        where: { id },
        include: {
          studants: true, // Traz os estudantes vinculados ao time
        },
      });
    }

    return await prisma.team.findMany({
      include: {
        studants: true,
      },
      orderBy: {
        rankingScore: "desc",
      }
    });
  },

  // Cria o time e vincula os estudantes em uma única operação
 async createTeam(data: CreateTeamInput) {
    const { teamName, students } = data;

    return await prisma.team.create({
      data: {
        name: teamName,
        studants: {
          connect: students.map((s) => ({
            id: s.id,
          })),
        },
      },
      include: {
        studants: true, // Retorna o time com os estudantes vinculados
      },
    });
  },


  async updateTeam(id: string, data: {gameStage: 'LABIRINTO_1' | 'LABIRINTO_2' | 'LABIRINTO_3', numberOfCommands: number}) {
    const { gameStage, numberOfCommands } = data;

    const team = await prisma.team.findUnique({
      where: { id },
    });

    if (!team) {
      throw new Error("Time não encontrado");
    }

    const score = gameStage === "LABIRINTO_1" ? 1000 :
                  gameStage === "LABIRINTO_2" ? 2000 :
                  gameStage === "LABIRINTO_3" ? 3000 : 0;

    return await prisma.team.update({
      where: { id },
      data: {
        gameStage,
        numberOfCommands,
        rankingScore: team.rankingScore + numberOfCommands + score
      },
      include: {
        studants: true,
      },
    });
  },

  async updateWin(id: string, data: { winned: boolean }) {
    const { winned } = data;

    const team = await prisma.team.findUnique({
      where: { id },
    });

    if (!team) {
      throw new Error("Time não encontrado");
    }

    return await prisma.team.update({
      where: { id },
      data: {
        winned
      },
      include: {
        studants: true,
      },
    });
  }
};