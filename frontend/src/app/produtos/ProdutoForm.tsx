'use client';

import { useState } from 'react';
import { productsApi } from '@/lib/api';

export function ProdutoForm() {
  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('UN');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess(false);
    try {
      await productsApi.create({ sku, name, unit });
      setSuccess(true);
      setSku('');
      setName('');
      setTimeout(() => window.location.reload(), 800);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar produto');
    }
  }
  return (
    <form onSubmit={handleSubmit} style={{ marginTop: '1rem' }}>
      <h2>Novo produto</h2>
      <input placeholder="SKU" value={sku} onChange={(e) => setSku(e.target.value)} required />
      <input placeholder="Nome" value={name} onChange={(e) => setName(e.target.value)} required />
      <input placeholder="Unidade" value={unit} onChange={(e) => setUnit(e.target.value)} />
      <button type="submit">Criar</button>
      {error && <p className="error">{error}</p>}
      {success && <p style={{ color: 'green' }}>Produto criado.</p>}
    </form>
  );
}
