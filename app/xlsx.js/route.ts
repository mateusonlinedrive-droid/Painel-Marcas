import {xlsx} from '@/lib/ui-generated';
export async function GET(){return new Response(xlsx,{headers:{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-store'}});}
