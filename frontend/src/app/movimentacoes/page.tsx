import { inventoryApi } from '@/lib/api';

export default async function MovimentacoesPage() {
  let history: Array<{ id: string; type: string; productSku: string; quantity: number; reason: string; createdAt: string }> = [];
  try {
    history = await inventoryApi.history({ limit: 50 });
  } catch (e) {
    console.error(e);
  }
  return (
    <div>
      <h1>Histórico de movimentações</h1>
      <table>
        <thead>
          <tr><th>Data</th><th>Tipo</th><th>SKU</th><th>Quantidade</th><th>Motivo</th></tr>
        </thead>
        <tbody>
          {history.map((m) => (
            <tr key={m.id}>
              <td>{new Date(m.createdAt).toLocaleString('pt-BR')}</td>
              <td>{m.type}</td>
              <td>{m.productSku}</td>
              <td>{m.quantity}</td>
              <td>{m.reason}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {history.length === 0 && <p>Nenhuma movimentação ou API indisponível.</p>}
    </div>
  );
}
