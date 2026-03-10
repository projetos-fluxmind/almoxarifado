import { inventoryApi, locationsApi } from '@/lib/api';

export default async function EstoquePage() {
  let levels: Array<{ productName: string; productSku: string; locationCode: string; quantity: number; unit: string }> = [];
  let locations: Array<{ id: string; code: string; name: string }> = [];
  try {
    [levels, locations] = await Promise.all([inventoryApi.levels(), locationsApi.list()]);
  } catch (e) {
    console.error(e);
  }
  return (
    <div>
      <h1>Níveis de estoque</h1>
      <table>
        <thead>
          <tr><th>Produto</th><th>SKU</th><th>Local</th><th>Quantidade</th><th>Unidade</th></tr>
        </thead>
        <tbody>
          {levels.map((l, i) => (
            <tr key={i}>
              <td>{l.productName}</td>
              <td>{l.productSku}</td>
              <td>{l.locationCode}</td>
              <td>{l.quantity}</td>
              <td>{l.unit}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {levels.length === 0 && <p>Nenhum item em estoque ou API indisponível. Cadastre produtos, locais e faça entradas.</p>}
    </div>
  );
}
