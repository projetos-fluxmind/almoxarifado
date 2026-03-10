'use client';

import { useState } from 'react';
import { locationsApi } from '@/lib/api';

export function LocalForm() {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess(false);
    try {
      await locationsApi.create({ code, name, type: 'WAREHOUSE' });
      setSuccess(true);
      setCode('');
      setName('');
      setTimeout(() => window.location.reload(), 800);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar local');
    }
  }
  return (
    <form onSubmit={handleSubmit} style={{ marginTop: '1rem' }}>
      <h2>Novo local</h2>
      <input placeholder="Código" value={code} onChange={(e) => setCode(e.target.value)} required />
      <input placeholder="Nome" value={name} onChange={(e) => setName(e.target.value)} required />
      <button type="submit">Criar</button>
      {error && <p className="error">{error}</p>}
      {success && <p style={{ color: 'green' }}>Local criado.</p>}
    </form>
  );
}
