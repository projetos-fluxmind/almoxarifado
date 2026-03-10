'use client';

import { useState } from 'react';
import { suppliersApi } from '@/lib/api';

export function FornecedorForm() {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess(false);
    try {
      await suppliersApi.create({ name });
      setSuccess(true);
      setName('');
      setTimeout(() => window.location.reload(), 800);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar fornecedor');
    }
  }
  return (
    <form onSubmit={handleSubmit} style={{ marginTop: '1rem' }}>
      <h2>Novo fornecedor</h2>
      <input placeholder="Nome" value={name} onChange={(e) => setName(e.target.value)} required />
      <button type="submit">Criar</button>
      {error && <p className="error">{error}</p>}
      {success && <p style={{ color: 'green' }}>Fornecedor criado.</p>}
    </form>
  );
}
