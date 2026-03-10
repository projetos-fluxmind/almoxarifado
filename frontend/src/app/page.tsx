import Link from 'next/link';
import { inventoryApi } from '@/lib/api';

export default async function HomePage() {
  let lowStock: Array<{ productName: string; productSku: string; quantity: number; reorderPoint: number }> = [];
  let levelsCount = 0;
  try {
    lowStock = await inventoryApi.lowStock();
    const levels = await inventoryApi.levels();
    levelsCount = levels.length;
  } catch {
    // API pode estar indisponível
  }
  return (
    <div>
      <h1>Almoxarifado</h1>
      <p>Sistema de Gestão de Estoque — controle de materiais, movimentações e pedidos de compra.</p>
      <section style={{ marginTop: '2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
        <Link href="/estoque" style={{ padding: '1rem', border: '1px solid #eee', borderRadius: 8 }}>
          <strong>Níveis de estoque</strong>
          <p style={{ margin: '0.5rem 0 0', fontSize: '1.5rem' }}>{levelsCount}</p>
        </Link>
        <Link href="/estoque-baixo" style={{ padding: '1rem', border: '1px solid #eee', borderRadius: 8 }}>
          <strong>Estoque baixo</strong>
          <p style={{ margin: '0.5rem 0 0', fontSize: '1.5rem', color: lowStock.length > 0 ? '#c00' : undefined }}>{lowStock.length}</p>
        </Link>
        <Link href="/produtos" style={{ padding: '1rem', border: '1px solid #eee', borderRadius: 8 }}>
          <strong>Produtos</strong>
        </Link>
        <Link href="/pedidos" style={{ padding: '1rem', border: '1px solid #eee', borderRadius: 8 }}>
          <strong>Pedidos de compra</strong>
        </Link>
      </section>
      {lowStock.length > 0 && (
        <section style={{ marginTop: '2rem' }}>
          <h2>Alertas de estoque baixo</h2>
          <table>
            <thead>
              <tr><th>Produto</th><th>SKU</th><th>Saldo</th><th>Ponto de pedido</th></tr>
            </thead>
            <tbody>
              {lowStock.slice(0, 10).map((item, i) => (
                <tr key={i}>
                  <td>{item.productName}</td>
                  <td>{item.productSku}</td>
                  <td>{item.quantity}</td>
                  <td>{item.reorderPoint}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
