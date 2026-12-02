import {handle} from '@/lib/server';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export const maxDuration=60;
const route=(request:Request)=>handle(request,new URL(request.url).pathname.replace(/^\/api\//,''));
export const GET=route;
export const POST=route;
