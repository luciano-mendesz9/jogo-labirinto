'use server';
import { studantService } from "../server/services/studant.service";

export async function POST(request: Request) {
    try {
        const { name } = await request.json();
        const student = await studantService.createStudant({ name });

        if (student) {
            return new Response(JSON.stringify(student), { status: 201 });
        } else {
            return new Response("Error creating student", { status: 500 });
        }

    } catch (error) {
        console.error("Error in POST /api/studants:", error);
        return new Response("Internal Server Error", { status: 500 });
    }
}

// se tiver ?id=id  buscar 1 estudante, se não tiver buscar todos
export async function GET() {
    try {

        const id =  null;
        
        if (id) {
            const student = await studantService.getStudentById(id);
            if (student) {
                return new Response(JSON.stringify(student), { status: 200 });
            } else {
                return new Response("Student not found", { status: 404 });
            }
        } else {
            const students = await studantService.getAllStudents();
            return new Response(JSON.stringify(students), { status: 200 });
        }
        
    }

        catch (error) {
        console.error("Error in GET /api/studants:", error);
        return new Response("Internal Server Error", { status: 500 });
        }
    
}