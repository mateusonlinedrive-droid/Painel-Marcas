import {NextResponse} from 'next/server';
// The application intentionally permits unauthenticated access in public mode.
export function proxy(){return NextResponse.next();}
export const config={matcher:['/','/api/:path*','/historico','/entrar','/auth/:path*']};
