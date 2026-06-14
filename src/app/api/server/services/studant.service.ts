import { prisma } from "../lib/prisma";

class StudantService {
    async createStudant({name}: {name: string}) {
        try {

            const student = await prisma.studant.create({
                data: {
                    name    
                }
            });

            return student;

        } catch (error) {
            console.error("Error creating student:", error);
            return null;
        }
    }

    async getAllStudents() {
        try {
            // retornar em ordem alfabética
            const students = await prisma.studant.findMany({
                orderBy: {
                    name: "asc"
                }
            });
            return students;
        } catch (error) {
            console.error("Error fetching students:", error);
            return [];
        }
    }

    async getStudentById(id: string) {
        try {
            const student = await prisma.studant.findUnique({
                where: { id }
            });
            return student;
        } catch (error) {
            console.error("Error fetching student:", error);
            return null;
        }
    }
}

export const studantService = new StudantService();