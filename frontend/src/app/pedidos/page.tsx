import { purchaseOrdersApi } from '@/lib/api';
import Link from 'next/link';

export default async function PedidosPage() {
  let orders: Array<{ id: string; number: string; supplierName: string; status: string; lines: Array<{ productName: string; quantity: number; quantityReceived: number }> }> = [];
  try {
    orders = await purchaseOrdersApi.list();
  } catch (e) {
    console.error(e);
  }
  return (
    <div>
      <h1>Pedidos de compra</h1>
      <table>
        <thead>
          <tr><th>Número</th><th>Fornecedor</th><th>Status</th><th>Itens</th></tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id}>
              <td><Link href={`/pedidos/${o.id}`}>{o.number}</Link></td>
              <td>{o.supplierName}</td>
              <td>{o.status}</td>
              <td>{o.lines.map((l) => `${l.productName}: ${l.quantityReceived}/${l.quantity}`).join(', ')}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {orders.length === 0 && <p>Nenhum pedido ou API indisponível.</p>}
    </div>
  );
}
