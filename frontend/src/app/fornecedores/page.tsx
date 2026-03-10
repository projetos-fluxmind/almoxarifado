import { suppliersApi } from '@/lib/api';
import { FornecedorForm } from './FornecedorForm';

export default async function FornecedoresPage() {
  let suppliers: Array<{ id: string; name: string }> = [];
  try {
    suppliers = await suppliersApi.list();
  } catch (e) {
    console.error(e);
  }
  return (
    <div>
      <h1>Fornecedores</h1>
      <FornecedorForm />
      <table style={{ marginTop: '1.5rem' }}>
        <thead>
          <tr><th>Nome</th></tr>
        </thead>
        <tbody>
          {suppliers.map((s) => (
            <tr key={s.id}>
              <td>{s.name}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
