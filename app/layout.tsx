import type { Metadata } from 'next';
export const metadata:Metadata={title:'Gestão da Operação',description:'Marcas, creators, convites, metas, produtos foco e comissões.'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="pt-BR"><body>{children}</body></html>;}
