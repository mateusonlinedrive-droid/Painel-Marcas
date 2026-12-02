import {domain} from '@/lib/ui-generated';
export async function GET(){return new Response(domain,{headers:{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-store'}});}
