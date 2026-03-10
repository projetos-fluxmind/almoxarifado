import type { Metadata } from 'next';
import './globals.css';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Almoxarifado',
  description: 'Sistema de Gestão de Almoxarifado',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>
        <nav style={{ padding: '1rem 2rem', borderBottom: '1px solid #eee', display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
          <Link href="/">Início</Link>
          <Link href="/produtos">Produtos</Link>
          <Link href="/estoque">Estoque</Link>
          <Link href="/estoque-baixo">Estoque baixo</Link>
          <Link href="/movimentacoes">Movimentações</Link>
          <Link href="/pedidos">Pedidos de compra</Link>
          <Link href="/locais">Locais</Link>
          <Link href="/fornecedores">Fornecedores</Link>
        </nav>
        <main style={{ padding: '2rem', maxWidth: 1200, margin: '0 auto' }}>
          {children}
        </main>
      </body>
    </html>
  );
}
