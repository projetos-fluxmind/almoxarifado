import { productsApi } from '@/lib/api';
import Link from 'next/link';
import { ProdutoForm } from './ProdutoForm';

export default async function ProdutosPage() {
  let products: Array<{ id: string; sku: string; name: string; unit: string; reorderPoint: number }> = [];
  try {
    products = await productsApi.list({});
  } catch (e) {
    console.error(e);
  }
  return (
    <div>
      <h1>Produtos</h1>
      <ProdutoForm />
      <table style={{ marginTop: '1.5rem' }}>
        <thead>
          <tr><th>SKU</th><th>Nome</th><th>Unidade</th><th>Ponto de pedido</th></tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td>{p.sku}</td>
              <td><Link href={`/produtos/${p.id}`}>{p.name}</Link></td>
              <td>{p.unit}</td>
              <td>{p.reorderPoint}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
