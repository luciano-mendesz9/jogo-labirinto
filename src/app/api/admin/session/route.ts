import { adminCookie, clearAdminCookie, isAdmin } from '@/src/lib/competition/admin-auth';
export async function GET(request: Request) { return Response.json({authenticated:isAdmin(request)}); }
export async function POST(request: Request) {
  const body = await request.json().catch(()=>({}));
  const cookie = adminCookie(body.password);
  if (!cookie) return Response.json({error:'Senha incorreta.'},{status:401});
  return Response.json({authenticated:true},{headers:{'Set-Cookie':cookie}});
}
export async function DELETE() { return Response.json({authenticated:false},{headers:{'Set-Cookie':clearAdminCookie()}}); }
