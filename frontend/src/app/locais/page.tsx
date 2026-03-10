import { locationsApi } from '@/lib/api';
import { LocalForm } from './LocalForm';

export default async function LocaisPage() {
  let locations: Array<{ id: string; code: string; name: string; type: string }> = [];
  try {
    locations = await locationsApi.list();
  } catch (e) {
    console.error(e);
  }
  return (
    <div>
      <h1>Locais de armazenagem</h1>
      <LocalForm />
      <table style={{ marginTop: '1.5rem' }}>
        <thead>
          <tr><th>Código</th><th>Nome</th><th>Tipo</th></tr>
        </thead>
        <tbody>
          {locations.map((l) => (
            <tr key={l.id}>
              <td>{l.code}</td>
              <td>{l.name}</td>
              <td>{l.type}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
