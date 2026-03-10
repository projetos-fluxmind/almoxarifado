import { inventoryApi } from '@/lib/api';

export default async function EstoqueBaixoPage() {
  let items: Array<{ productName: string; productSku: string; locationCode: string; quantity: number; reorderPoint: number; unit: string }> = [];
  try {
    items = await inventoryApi.lowStock();
  } catch (e) {
    console.error(e);
  }
  return (
    <div>
      <h1>Estoque baixo</h1>
      <p>Itens com saldo &le; ponto de pedido.</p>
      <table>
        <thead>
          <tr><th>Produto</th><th>SKU</th><th>Local</th><th>Saldo</th><th>Ponto de pedido</th><th>Unidade</th></tr>
        </thead>
        <tbody>
          {items.map((i, k) => (
            <tr key={k}>
              <td>{i.productName}</td>
              <td>{i.productSku}</td>
              <td>{i.locationCode}</td>
              <td>{i.quantity}</td>
              <td>{i.reorderPoint}</td>
              <td>{i.unit}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {items.length === 0 && <p>Nenhum item em estoque baixo.</p>}
    </div>
  );
}
