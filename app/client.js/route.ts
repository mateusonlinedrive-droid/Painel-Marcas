import {client} from '@/lib/ui-generated';
export async function GET(){return new Response(client,{headers:{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-store'}});}
