const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export async function api<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options?.headers },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || res.statusText);
  }
  return res.json();
}

export const productsApi = {
  list: (params?: { activeOnly?: boolean; categoryId?: string }) =>
    api<Array<{ id: string; sku: string; name: string; unit: string; reorderPoint: number }>>(
      '/api/products' + (params ? '?' + new URLSearchParams(params as Record<string, string>).toString() : '')
    ),
  get: (id: string) => api<{ id: string; sku: string; name: string; unit: string }>(`/api/products/${id}`),
  create: (body: { sku: string; name: string; unit: string; description?: string; reorderPoint?: number }) =>
    api<{ id: string }>('/api/products', { method: 'POST', body: JSON.stringify(body) }),
};

export const inventoryApi = {
  levels: (params?: { locationId?: string; productId?: string }) =>
    api<Array<{ productId: string; locationId: string; productName: string; productSku: string; locationCode: string; quantity: number; unit: string }>>(
      '/api/inventory/levels' + (params ? '?' + new URLSearchParams(params as Record<string, string>).toString() : '')
    ),
  lowStock: (locationId?: string) =>
    api<Array<{ productName: string; productSku: string; locationCode: string; quantity: number; reorderPoint: number; unit: string }>>(
      '/api/inventory/low-stock' + (locationId ? '?locationId=' + encodeURIComponent(locationId) : '')
    ),
  history: (params?: { productId?: string; locationId?: string; limit?: number }) =>
    api<Array<{ id: string; type: string; productSku: string; quantity: number; reason: string; createdAt: string }>>(
      '/api/inventory/history' + (params ? '?' + new URLSearchParams(params as Record<string, string>).toString() : '')
    ),
  add: (body: { productId: string; locationId: string; quantity: number; unit: string; reason?: string }) =>
    api<{ movementId: string }>('/api/inventory/add', { method: 'POST', body: JSON.stringify(body) }),
  remove: (body: { productId: string; locationId: string; quantity: number; reason?: string }) =>
    api<{ movementId: string }>('/api/inventory/remove', { method: 'POST', body: JSON.stringify(body) }),
};

export const locationsApi = {
  list: () => api<Array<{ id: string; code: string; name: string; type: string }>>('/api/locations'),
  create: (body: { code: string; name: string; type?: string }) =>
    api<{ id: string }>('/api/locations', { method: 'POST', body: JSON.stringify(body) }),
};

export const suppliersApi = {
  list: () => api<Array<{ id: string; name: string }>>('/api/suppliers'),
  create: (body: { name: string; document?: string; contact?: string }) =>
    api<{ id: string }>('/api/suppliers', { method: 'POST', body: JSON.stringify(body) }),
};

export const purchaseOrdersApi = {
  list: (status?: string) =>
    api<Array<{ id: string; number: string; supplierName: string; status: string; lines: Array<{ productName: string; quantity: number; quantityReceived: number }> }>>(
      '/api/purchase-orders' + (status ? '?status=' + encodeURIComponent(status) : '')
    ),
  get: (id: string) => api<{ id: string; number: string; supplierName: string; status: string; lines: Array<{ id: string; productName: string; quantity: number; quantityReceived: number }> }>(`/api/purchase-orders/${id}`),
  create: (body: { number: string; supplierId: string; lines: Array<{ productId: string; quantity: number; unitPrice: number }> }) =>
    api<{ id: string }>('/api/purchase-orders', { method: 'POST', body: JSON.stringify(body) }),
};
